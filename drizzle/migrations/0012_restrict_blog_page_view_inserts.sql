DROP POLICY IF EXISTS "Anyone can log a blog page view" ON public.blog_page_views;
CREATE POLICY "Anyone can log a valid blog page view" ON public.blog_page_views
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(slug) BETWEEN 1 AND 200
  AND lang IN ('es','en')
  AND (country IS NULL OR char_length(country) <= 100)
  AND (city IS NULL OR char_length(city) <= 100)
  AND (referrer IS NULL OR char_length(referrer) <= 1000)
  AND (device IS NULL OR char_length(device) <= 50)
  AND (session_id IS NULL OR char_length(session_id) <= 100)
  AND created_at >= now() - interval '5 minutes'
  AND created_at <= now() + interval '5 minutes'
);