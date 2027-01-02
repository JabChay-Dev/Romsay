create table public.support_providers (
  name text primary key,
  type text not null check (type in ('clinic','person')),
  via text,
  phone text not null check (replace(phone,' ','') ~ '^0[1-9][0-9]{7,8}$'),
  email text,
  url text not null check (url like 'https://%'),
  icon text check (icon ~ '^[a-z0-9_-]+[.](png|jpg|webp)$'),
  checked date not null,
  place text not null check (place = 'pp'),
  services text[] not null check (services <@ array['therapy','family','assessment','psychiatry']),
  languages text[] not null check (languages <@ array['kh','en','fr','es']),
  "phoneService" text check ("phoneService" = any(services)),
  info text[] not null check (cardinality(info) = 2)
);

alter table public.support_providers enable row level security;
revoke all on public.support_providers from public, anon, authenticated;
grant select on public.support_providers to anon, authenticated;
create policy "Read recently reviewed support listings" on public.support_providers
  for select to anon, authenticated
  using (checked between (now() at time zone 'Asia/Phnom_Penh')::date - 89
                     and (now() at time zone 'Asia/Phnom_Penh')::date);

insert into public.support_providers
select * from jsonb_populate_recordset(null::public.support_providers, $providers$
[
{"name":"TPO Treatment Center","icon":"tpo.jpg","type":"clinic","phone":"016 222 597","url":"https://tpocambodia.org/contact-us/","checked":"2026-12-30","place":"pp","services":["therapy","psychiatry","family"],"languages":[],"phoneService":"therapy","info":["Individual and group therapy, trauma support and psychiatric care. Phone counselling is also available. Daily 8 am–noon and 1–4 pm.","ការប្រឹក្សាបុគ្គល និងក្រុម ការគាំទ្រផ្លូវចិត្ត និងសេវាចិត្តវេជ្ជសាស្ត្រ។ មានការប្រឹក្សាតាមទូរសព្ទ។ រាល់ថ្ងៃ ម៉ោង ៨–១២ និង ១–៤ រសៀល។"]},
{"name":"Optimistic Counselling","icon":"optimistic.webp","type":"clinic","phone":"096 204 4227","email":"optimisticcounselling@gmail.com","checked":"2026-12-30","url":"https://www.optimisticcounselling.com/contact","place":"pp","services":["therapy","assessment","family"],"languages":["kh","en","fr"],"info":["Individual counselling, in-home family therapy and assessments for learning difficulties.","ការប្រឹក្សាបុគ្គល ការព្យាបាលគ្រួសារនៅផ្ទះ និងការវាយតម្លៃការលំបាកក្នុងការសិក្សា។"]},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["kh","en"],"place":"pp","checked":"2026-12-30","via":"Sombok Psychology","icon":"sombok.webp","name":"Rada Chhorn","services":["therapy","family"],"url":"https://www.sombokpsychology.com/our-team/rada","info":["Senior psychologist working with children, adults, couples and families.","អ្នកចិត្តវិទ្យាជាន់ខ្ពស់ដែលធ្វើការជាមួយកុមារ មនុស្សពេញវ័យ គូស្វាមីភរិយា និងគ្រួសារ។"]},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["kh","en"],"place":"pp","checked":"2026-12-30","via":"Sombok Psychology","icon":"sombok.webp","name":"Sinath Oeur","services":["therapy"],"url":"https://www.sombokpsychology.com/our-team/sinath","info":["Psychologist with experience supporting teenagers, young adults and women.","អ្នកចិត្តវិទ្យាដែលមានបទពិសោធន៍ជួយយុវវ័យ យុវជន និងស្ត្រី។"]},
{"place":"pp","phone":"012 208 318","email":"admin@thebamboocentre.com","url":"https://www.thebamboocentre.com/our-team/","checked":"2027-01-02","icon":"bamboo.png","type":"clinic","name":"The Bamboo Centre","services":["therapy","family","assessment"],"languages":["kh","en"],"info":["Counselling for children, teens and adults, including couples and family therapy. Assessments are also available.","ការប្រឹក្សាសម្រាប់កុមារ យុវវ័យ និងមនុស្សពេញវ័យ រួមទាំងការព្យាបាលគូស្វាមីភរិយា និងគ្រួសារ។ មានសេវាវាយតម្លៃផងដែរ។"]},
{"place":"pp","phone":"012 208 318","email":"admin@thebamboocentre.com","url":"https://www.thebamboocentre.com/our-team/","checked":"2027-01-02","icon":"bamboo.png","type":"person","name":"Dr. Derek Mitchell","via":"The Bamboo Centre","services":["therapy"],"languages":[],"info":["Clinical psychologist supporting adults and adolescents with anxiety, depression, grief and the effects of trauma.","អ្នកចិត្តវិទ្យាគ្លីនិកដែលជួយមនុស្សពេញវ័យ និងយុវវ័យដែលមានការថប់បារម្ភ ជំងឺធ្លាក់ទឹកចិត្ត ទុក្ខសោក និងផលប៉ះពាល់ពីរបួសផ្លូវចិត្ត។"]},
{"place":"pp","phone":"012 208 318","email":"admin@thebamboocentre.com","url":"https://www.thebamboocentre.com/our-team/","checked":"2027-01-02","icon":"bamboo.png","type":"person","name":"Serey Samchet","via":"The Bamboo Centre","services":["therapy"],"languages":[],"info":["Clinical psychologist with experience in arts therapy and trauma support for children and adults.","អ្នកចិត្តវិទ្យាគ្លីនិកដែលមានបទពិសោធន៍ព្យាបាលតាមរយៈសិល្បៈ និងជួយកុមារ និងមនុស្សពេញវ័យដែលមានរបួសផ្លូវចិត្ត។"]},
{"type":"clinic","name":"Sunrise Mental Clinic","phone":"012 545 565","place":"pp","checked":"2027-01-02","url":"https://cambodia.embassy.gov.au/penh/MedicalServiceProviders.html","services":["therapy"],"languages":[],"info":["Outpatient psychological care and counselling in Tuol Tompong 2, Phnom Penh.","សេវាព្យាបាលផ្លូវចិត្ត និងការប្រឹក្សាសម្រាប់អ្នកជំងឺក្រៅ នៅទួលទំពូងទី២ ភ្នំពេញ។"]},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["kh","en"],"place":"pp","checked":"2027-01-02","via":"Sombok Psychology","icon":"sombok.webp","name":"Chendamony Sokun","info":["Counselling for adults, children and couples using a trauma-informed approach.","ការប្រឹក្សាសម្រាប់មនុស្សពេញវ័យ កុមារ និងគូស្វាមីភរិយា ដោយគិតគូរពីរបួសផ្លូវចិត្ត។"],"services":["therapy"],"url":"https://www.sombokpsychology.com/our-team/chenda"},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["kh","en"],"place":"pp","checked":"2027-01-02","via":"Sombok Psychology","icon":"sombok.webp","name":"Channan Nou","info":["Psychologist offering counselling to children, teenagers and adults in Khmer and English.","អ្នកចិត្តវិទ្យាផ្តល់ការប្រឹក្សាដល់កុមារ យុវវ័យ និងមនុស្សពេញវ័យ ជាភាសាខ្មែរ និងអង់គ្លេស។"],"services":["therapy"],"url":"https://www.sombokpsychology.com/our-team/channan"},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["es","en"],"place":"pp","checked":"2027-01-02","via":"Sombok Psychology","icon":"sombok.webp","name":"Mariana Ramírez Zavala","info":["Psychoeducational assessments to understand learning differences and disabilities.","ការវាយតម្លៃផ្នែកចិត្តវិទ្យាអប់រំ ដើម្បីយល់ពីភាពខុសគ្នា និងពិការភាពក្នុងការសិក្សា។"],"services":["assessment"],"url":"https://www.sombokpsychology.com/our-team/mariana"},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["en"],"place":"pp","checked":"2027-01-02","via":"Sombok Psychology","icon":"sombok.webp","name":"Ruth Rossi","info":["Psychotherapist using narrative therapy to help clients explore their experiences and relationships.","អ្នកព្យាបាលផ្លូវចិត្តដែលប្រើការនិទានរឿង ដើម្បីជួយស្វែងយល់ពីបទពិសោធន៍ និងទំនាក់ទំនងរបស់ខ្លួន។"],"services":["therapy"],"url":"https://www.sombokpsychology.com/our-team/ruth"},
{"type":"person","phone":"077 566 110","email":"info@sombokpsychology.com","languages":["en"],"place":"pp","checked":"2027-01-02","via":"Sombok Psychology","icon":"sombok.webp","name":"Matthew Stock","info":["Counselling for individuals, couples and families, with experience in trauma support.","ការប្រឹក្សាសម្រាប់បុគ្គល គូស្វាមីភរិយា និងគ្រួសារ ដោយមានបទពិសោធន៍ជួយអ្នកមានរបួសផ្លូវចិត្ត។"],"services":["therapy","family"],"url":"https://www.sombokpsychology.com/our-team/matthew"}
]
$providers$::jsonb);
