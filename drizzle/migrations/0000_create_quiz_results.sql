CREATE TABLE public.quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  theme text NOT NULL,
  level text NOT NULL,
  score integer NOT NULL CHECK (score >= 0),
  total integer NOT NULL CHECK (total > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (score <= total)
);
CREATE INDEX quiz_results_user_created_idx ON public.quiz_results (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.quiz_results TO authenticated;
GRANT ALL ON public.quiz_results TO service_role;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read their own quiz results" ON public.quiz_results FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users add their own quiz results" ON public.quiz_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete their own quiz results" ON public.quiz_results FOR DELETE TO authenticated USING (auth.uid() = user_id);