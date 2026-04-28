create table if not exists public.novels (
  id bigint generated always as identity primary key,
  title text not null,
  slogan text not null,
  short_intro text not null,
  full_intro text not null,
  cover_url text not null,
  genre text not null,
  author text not null,
  featured_rank int default 1,
  created_at timestamptz default now()
);

create table if not exists public.story_scenes (
  id bigint generated always as identity primary key,
  novel_id bigint not null references public.novels(id) on delete cascade,
  scene_order int not null,
  title text not null,
  content text not null,
  created_at timestamptz default now(),
  unique (novel_id, scene_order)
);

insert into public.novels
(title, slogan, short_intro, full_intro, cover_url, genre, author, featured_rank)
values
(
  '雾港回响',
  '每一次翻页，都是你亲手触发的平行命运。',
  '在常年被海雾吞没的港口城，你收到一封署名为“未来的你”的信。',
  '临海旧城“盐灯港”每到午夜，钟楼都会倒转一分钟。那一分钟内，所有人都会听见不属于这个世界的低语。你是一名失眠记者，在追查神秘失踪案时，意外得到一本会自己翻页的航海日志。它记录着未来七夜会发生的灾难，而每一次你读完一页，现实就会发生细微改变。你将决定相信谁、牺牲谁，以及是否让整座城市保留记忆。',
  'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80',
  '悬疑 · 都市奇幻',
  '林岚',
  1
)
on conflict do nothing;

insert into public.story_scenes (novel_id, scene_order, title, content)
select n.id, s.scene_order, s.title, s.content
from public.novels n
cross join (
  values
    (1, '第一夜: 逆时钟', '你站在钟楼下，秒针在 59 秒时停顿。街灯一盏盏熄灭，耳边有人低语: “别回头。”你还是转身了，看见自己正从雾里走来。'),
    (2, '第二夜: 无名信箱', '旧邮局地下室里，铁皮信箱编号 404。你打开它，里面没有信，只有一截湿漉漉的船绳，像刚从海里捞起。'),
    (3, '第三夜: 潮汐剧院', '废弃剧院突然亮灯，舞台上空无一人，却响起你的采访录音。录音里，你说出了从未说过的话: “港口要忘记我了。”'),
    (4, '第四夜: 镜海', '凌晨四点，海面像镜子一样平静。你把日志最后一页撕开，纸背出现新字迹: “若想救城，先让一个人被彻底遗忘。”')
) as s(scene_order, title, content)
where n.title = '雾港回响'
on conflict do nothing;
