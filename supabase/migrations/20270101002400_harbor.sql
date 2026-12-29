-- Harbor, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists harbor;
grant usage on schema harbor to anon, authenticated, service_role;

-- Money is in cents everywhere.
create table harbor.appeals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  position integer not null,
  title text not null,
  title_ar text not null,
  goal integer not null check (goal > 0),
  -- What had come in before this page was opened.
  already integer not null default 0,
  line text not null,
  line_ar text not null,
  body text not null,
  body_ar text not null,
  -- What an amount does: [{ dollars, en, ar }], the smallest first.
  buys jsonb not null
);
create table harbor.launches (
  id uuid primary key default gen_random_uuid(),
  at timestamp not null,
  minutes integer not null,
  people integer not null,
  force integer not null,
  text text not null,
  text_ar text not null
);
create table harbor.supporters (
  id uuid primary key default gen_random_uuid(),
  appeal_id uuid not null references harbor.appeals (id) on delete cascade,
  name text not null,
  name_ar text not null,
  amount integer not null,
  message text not null default '',
  message_ar text not null default '',
  at timestamptz not null
);
-- A gift that comes back every month.
create table harbor.promises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  appeal_id uuid not null references harbor.appeals (id),
  amount integer not null check (amount between 200 and 1000000),
  name text not null default '',
  status text not null default 'on' check (status in ('on', 'paused', 'over')),
  next_on date not null,
  made_at timestamptz not null default clock_timestamp()
);
create table harbor.gifts (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default upper(left(replace(gen_random_uuid()::text, '-', ''), 8)),
  user_id uuid not null references auth.users (id) on delete cascade,
  appeal_id uuid not null references harbor.appeals (id),
  promise_id uuid references harbor.promises (id) on delete set null,
  amount integer not null check (amount between 200 and 1000000),
  name text not null default '' check (char_length(name) <= 80),
  message text not null default '' check (char_length(message) <= 200),
  at timestamptz not null default clock_timestamp()
);
create index supporters_appeal_idx on harbor.supporters (appeal_id);
create index promises_user_idx on harbor.promises (user_id);
create index promises_appeal_idx on harbor.promises (appeal_id);
create index gifts_user_idx on harbor.gifts (user_id);
create index gifts_appeal_idx on harbor.gifts (appeal_id);
create index gifts_promise_idx on harbor.gifts (promise_id);

alter table harbor.appeals enable row level security;
alter table harbor.launches enable row level security;
alter table harbor.supporters enable row level security;
alter table harbor.promises enable row level security;
alter table harbor.gifts enable row level security;
grant select on harbor.appeals, harbor.launches, harbor.supporters to anon, authenticated;
-- Money moves only through the functions below.
grant select on harbor.promises, harbor.gifts to authenticated;
grant all on all tables in schema harbor to service_role;
create policy "Anyone can read the appeals" on harbor.appeals for select using (true);
create policy "Anyone can read the log" on harbor.launches for select using (true);
create policy "Anyone can see who helped" on harbor.supporters for select using (true);
create policy "People see what they promised" on harbor.promises for select to authenticated using (user_id = (select auth.uid()));
create policy "People see what they gave" on harbor.gifts for select to authenticated using (user_id = (select auth.uid()));

-- A gift, once or every month. This is where a payment would be confirmed.
create function harbor.give(appeal uuid, amount integer, monthly boolean, name text, message text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  promise uuid;
  made text;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if amount not between 200 and 1000000 then raise exception 'wrong_amount' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('harbor' || me::text));
  if (select count(*) from harbor.gifts g where g.user_id = me and g.at > now() - interval '1 hour') >= 20 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  if monthly then
    insert into harbor.promises (user_id, appeal_id, amount, name, next_on)
    values (me, appeal, give.amount, btrim(give.name), current_date + interval '1 month') returning id into promise;
  end if;
  insert into harbor.gifts (user_id, appeal_id, promise_id, amount, name, message)
  values (me, appeal, promise, give.amount, btrim(give.name), btrim(give.message)) returning number into made;
  return made;
end $$;

-- What somebody changes about a promise of theirs: how much, or whether.
create function harbor.change_promise(promise uuid, status text, amount integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update harbor.promises p set
    status = change_promise.status,
    amount = change_promise.amount,
    -- Nobody pays for the months they had paused.
    next_on = greatest(p.next_on, case when p.status = 'paused' then current_date + 1 else p.next_on end)
  where p.id = promise and p.user_id = (select auth.uid()) and p.status <> 'over';
  return found;
end $$;

-- Takes what is due. Run every morning.
create function harbor.take_due() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  taken integer;
begin
  with due as (
    update harbor.promises p set next_on = p.next_on + interval '1 month' where p.status = 'on' and p.next_on <= current_date returning p.*
  )
  insert into harbor.gifts (user_id, appeal_id, promise_id, amount, name) select user_id, appeal_id, id, amount, name from due;
  get diagnostics taken = row_count;
  return taken;
end $$;

-- Somebody who has been giving for a while.
create function harbor.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  who text := case when language = 'ar' then 'سامي' else 'Sami' end;
  promise uuid;
  engine uuid := (select id from harbor.appeals where slug = 'a-second-engine');
  light uuid := (select id from harbor.appeals where slug = 'keep-the-light-on');
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from harbor.gifts g where g.user_id = me) then return; end if;
  insert into harbor.promises (user_id, appeal_id, amount, name, next_on, made_at)
  values (me, light, 1500, who, current_date + 12, now() - interval '5 months 18 days') returning id into promise;
  insert into harbor.gifts (user_id, appeal_id, promise_id, amount, name, at)
  select me, light, promise, 1500, who, now() - interval '18 days' - n * interval '1 month' from generate_series(0, 5) n;
  insert into harbor.gifts (user_id, appeal_id, amount, name, message, at)
  values (me, engine, 10000, who, case when language = 'ar' then 'عشان يرجع بالاتنين.' else 'Bring her home on two.' end, now() - interval '9 days');
end $$;
revoke execute on all functions in schema harbor from public, anon, authenticated;
grant execute on function harbor.give(uuid, integer, boolean, text, text), harbor.change_promise(uuid, text, integer), harbor.fill_demo(text) to authenticated;

insert into harbor.appeals (slug, position, title, title_ar, goal, already, line, line_ar, body, body_ar, buys) values
  ('a-second-engine', 1, 'A second engine for the Steadfast', 'موتور تاني للقارب «ثابت»', 4800000, 3125000, 'One engine gets her out. Two get her home.', 'موتور واحد بيطلّعه. اتنين بيرجّعوه.', 'The Steadfast has gone out on one engine since the other seized in October. She can still launch, but not past the bar when the wind is over force six, and that is when people call.

The new engine is built. It is on a pallet in a yard two hundred miles away with our name on it, waiting for the rest of the money.', 'القارب «ثابت» بيطلع بموتور واحد من ساعة ما التاني وقف في أكتوبر. لسه بيقدر يطلع، بس مش بعد البوغاز لما الريح تزيد عن قوة ستة، ودي بالظبط اللحظة اللي الناس بتتصل فيها.

الموتور الجديد جاهز. محطوط على طبلية في ورشة على بعد تلتمية كيلو واسمنا عليه، ومستني باقي الفلوس.', '[{"dollars": 5, "en": "fills the tank for a harbour patrol", "ar": "يملا التنك لدورية في المينا"}, {"dollars": 25, "en": "buys one of its eight fuel filters", "ar": "يشتري فلتر من فلاتر الوقود التمانية"}, {"dollars": 50, "en": "pays for an hour of fitting", "ar": "يدفع ساعة تركيب"}, {"dollars": 100, "en": "buys the bolts that hold it down", "ar": "يشتري المسامير اللي بتثبته"}, {"dollars": 250, "en": "buys a propeller blade", "ar": "يشتري ريشة من الرفّاص"}]'),
  ('twenty-dry-crew', 2, 'Twenty drysuits that are dry', 'عشرين بدلة غوص ما بتسرّبش', 1700000, 1298000, 'The old ones leak at the wrist. In January that matters.', 'القديمة بتسرّب من عند الكم. وفي يناير ده بيفرق.', 'A drysuit has one job, and after seven winters ours have stopped doing it. The crew tape the cuffs before they go. It holds for about forty minutes.

Twenty volunteers, twenty suits. Each is cut to the person who’ll wear it, with their name inside the collar.', 'البدلة الجافة ليها شغلانة واحدة، وبعد سبع شتاءات بتاعتنا بطّلت تعملها. الطاقم بيلف الكمام بشريط لاصق قبل ما يطلعوا. وبيمسك حوالي أربعين دقيقة.

عشرين متطوع، عشرين بدلة. كل واحدة متفصلة على صاحبها، واسمه جوه الياقة.', '[{"dollars": 5, "en": "buys a new wrist seal", "ar": "يشتري جلدة كم جديدة"}, {"dollars": 25, "en": "buys a pair of gloves", "ar": "يشتري جوز جوانتي"}, {"dollars": 50, "en": "buys a warm layer to go under it", "ar": "يشتري طبقة تدفية تتلبس تحتها"}, {"dollars": 100, "en": "pays for one waterproof zip", "ar": "يدفع تمن سوستة واحدة ضد المية"}, {"dollars": 250, "en": "buys a helmet with a light on it", "ar": "يشتري خوذة عليها كشاف"}]'),
  ('see-through-fog', 3, 'A radar that sees through fog', 'رادار بيشوف في الشبورة', 2600000, 841000, 'Ours is from 2004. It mistakes gulls for boats, and once a boat for a gull.', 'بتاعنا من 2004. بيفتكر النورس مركب، ومرة افتكر مركب نورس.', 'Fog comes in here about sixty days a year, and it doesn’t send word. On those days the crew steer by radar and by a person in the bow with a torch, listening.

A modern set picks out a head above the water at two hundred metres. It would halve the time we spend looking.', 'الشبورة بتنزل هنا حوالي ستين يوم في السنة، ومن غير ما تقول. في الأيام دي الطاقم بيمشي بالرادار، وبواحد واقف في المقدمة بكشاف وبيسمع.

الجهاز الحديث بيلقط راس فوق المية من ميتين متر. ويقلل وقت البحث للنص.', '[{"dollars": 5, "en": "buys a fuse, and they do go", "ar": "يشتري فيوز، وهو فعلًا بيتحرق"}, {"dollars": 25, "en": "buys three metres of cable", "ar": "يشتري تلاتة متر كابل"}, {"dollars": 50, "en": "trains one volunteer to read it", "ar": "يدرّب متطوع واحد يقراه"}, {"dollars": 100, "en": "buys the bracket on the mast", "ar": "يشتري القاعدة اللي على الصاري"}, {"dollars": 250, "en": "pays for a day of sea trials", "ar": "يدفع يوم تجارب في البحر"}]'),
  ('keep-the-light-on', 4, 'Whatever is needed next', 'اللي هنحتاجه بعد كده', 6000000, 4470000, 'Diesel, tea, batteries, and a roof that lets in less of the weather.', 'سولار وشاي وبطاريات، وسقف يدخّل مطرة أقل.', 'Most of what a station costs is not a boat. It’s the diesel, the phone line, the batteries in the pagers, and hot tea at four in the morning for someone wrapped in a blanket.

Gifts here go to whatever runs out first. It is the least exciting appeal we have, and the one we’d miss the most.', 'أغلب مصاريف المحطة مش القارب. هي السولار، وخط التليفون، وبطاريات أجهزة النداء، وشاي سخن الساعة أربعة الفجر لحد ملفوف في بطانية.

التبرعات هنا بتروح لأول حاجة تخلص. ده أقل نداء مثير عندنا، وأكتر واحد هنفتقده.', '[{"dollars": 5, "en": "keeps ten pagers awake for a week", "ar": "يشغّل عشر أجهزة نداء أسبوع"}, {"dollars": 25, "en": "buys tea for the whole winter", "ar": "يشتري شاي الشتا كله"}, {"dollars": 50, "en": "pays the phone line for a month", "ar": "يدفع خط التليفون شهر"}, {"dollars": 100, "en": "buys a week of diesel", "ar": "يشتري سولار أسبوع"}, {"dollars": 250, "en": "mends a square metre of roof", "ar": "يصلّح متر من السقف"}]');
insert into harbor.launches (at, minutes, people, force, text, text_ar) values
  (current_date - 1 + time '03:20', 95, 2, 7, 'Fishing boat with a rope round its propeller, drifting towards the rocks.', 'مركب صيد حبل اتلف على الرفّاص بتاعه، وبيتسحب ناحية الصخر.'),
  (current_date - 3 + time '14:05', 40, 1, 4, 'Paddleboarder blown past the bar. Tired, cold, and very polite.', 'واحد على لوح تجديف الهوا شاله لبعد البوغاز. تعبان وبردان ومؤدب جدًا.'),
  (current_date - 4 + time '22:40', 180, 3, 8, 'Yacht taking on water. Pumped her dry and towed her in.', 'يخت بتدخله مية. شفطناها وسحبناه لجوه.'),
  (current_date - 7 + time '11:15', 25, 0, 3, 'Reported swimmer in difficulty. It was a seal, in no difficulty at all.', 'بلاغ عن سبّاح في مشكلة. طلع فقمة، ومفيش أي مشكلة.'),
  (current_date - 9 + time '02:10', 140, 4, 7, 'Dinghy without lights in fog. Found them by their singing.', 'قارب صغير من غير نور في الشبورة. لقيناهم من صوت الغنا.'),
  (current_date - 12 + time '17:30', 60, 2, 5, 'Father and son cut off by the tide under the north cliff.', 'أب وابنه المد حاصرهم تحت الجرف الشمالي.'),
  (current_date - 16 + time '05:50', 210, 6, 9, 'Trawler’s engine room fire, already out when we got there. Stood by until dawn.', 'حريقة في أوضة موتور مركب جر، كانت طفت لما وصلنا. فضلنا جنبهم لحد الفجر.'),
  (current_date - 19 + time '20:00', 75, 1, 6, 'Kitesurfer with a broken line, two miles out and going the wrong way.', 'واحد بيركب أمواج بالطيارة والخيط اتقطع، على بعد تلاتة كيلو وماشي عكس الاتجاه.'),
  (current_date - 23 + time '13:25', 50, 3, 4, 'Hired motorboat, out of petrol. They had thought it was a full tank.', 'لانش إيجار خلص بنزينه. كانوا فاكرين التنك مليان.'),
  (current_date - 27 + time '23:55', 120, 1, 8, 'Sailor with a broken arm, taken off in a heavy swell.', 'بحّار دراعه مكسور، أخدناه من مركبه والموج عالي.'),
  (current_date - 31 + time '08:35', 35, 0, 2, 'Empty kayak. The owner was on the beach, wondering where it had gone.', 'كاياك فاضي. وصاحبه كان على الشط بيدوّر عليه.');
insert into harbor.supporters (appeal_id, name, name_ar, amount, message, message_ar, at)
select a.id, s.name, s.name_ar, s.amount, s.message, s.message_ar, now() - s.days * interval '1 day' from (values
  ('a-second-engine', 'Elias', 'إلياس', 5000, 'For the crew of 1998. You know what for.', 'لطاقم 1998. وإنتوا عارفين ليه.', 1),
  ('a-second-engine', 'Karim', 'كريم', 2500, '', '', 2),
  ('a-second-engine', 'Gus', 'جاس', 10000, 'I was the paddleboarder.', 'أنا بتاع لوح التجديف.', 4),
  ('a-second-engine', 'The Tuesday swimmers', 'سبّاحين التلات', 24000, '', '', 6),
  ('twenty-dry-crew', 'Tom', 'توم', 5000, 'Stay dry.', 'خليكوا ناشفين.', 1),
  ('twenty-dry-crew', 'Omar', 'عمر', 2500, '', '', 3),
  ('twenty-dry-crew', 'Viktor', 'فيكتور', 25000, 'One collar, please, with a stupid nickname in it.', 'ياقة واحدة لو سمحتوا، وجواها اسم دلع سخيف.', 5),
  ('see-through-fog', 'Hugo', 'هوجو', 2500, 'Sorry about the singing.', 'آسفين على الغنا.', 2),
  ('see-through-fog', 'Sami', 'سامي', 10000, '', '', 8),
  ('keep-the-light-on', 'Finn', 'فين', 2500, 'That tea was the best I’ve ever had.', 'الشاي ده كان أحلى شاي شربته في حياتي.', 1),
  ('keep-the-light-on', 'Rashid', 'راشد', 5000, '', '', 2),
  ('keep-the-light-on', 'Walter', 'والتر', 1000, 'Every month since 1987, now with a computer.', 'كل شهر من 1987، ودلوقتي بالكمبيوتر.', 4)
) as s (slug, name, name_ar, amount, message, message_ar, days) join harbor.appeals a on a.slug = s.slug;
