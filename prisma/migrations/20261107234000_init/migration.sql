-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "lesson_status" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "message_role" AS ENUM ('USER', 'ASSISTANT');

-- CreateEnum
CREATE TYPE "message_feedback" AS ENUM ('HELPFUL', 'NOT_HELPFUL');

-- CreateEnum
CREATE TYPE "flashcard_rating" AS ENUM ('AGAIN', 'HARD', 'GOOD', 'EASY');

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "bio" TEXT,
    "avatar_url" TEXT,
    "role" "role" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_stats" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "level" INTEGER NOT NULL DEFAULT 1,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "longest_streak" INTEGER NOT NULL DEFAULT 0,
    "review_success_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "last_active_at" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "daily_goal_minutes" INTEGER NOT NULL DEFAULT 30,
    "difficulty" "difficulty" NOT NULL DEFAULT 'MEDIUM',
    "learning_styles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "study_reminders" BOOLEAN NOT NULL DEFAULT true,
    "review_reminders" BOOLEAN NOT NULL DEFAULT true,
    "progress_updates" BOOLEAN NOT NULL DEFAULT true,
    "achievements" BOOLEAN NOT NULL DEFAULT true,
    "announcements" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "icon_name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chapters" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "subject_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chapters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lessons" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "chapter_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 0,
    "order" INTEGER NOT NULL DEFAULT 0,
    "is_locked" BOOLEAN NOT NULL DEFAULT false,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "enrolled_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_progress" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "status" "lesson_status" NOT NULL DEFAULT 'NOT_STARTED',
    "started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "breakdown_contents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "lesson_id" UUID NOT NULL,
    "overview" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "reading_time_minutes" INTEGER NOT NULL DEFAULT 5,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "breakdown_contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concepts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "breakdown_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "concepts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "terms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "breakdown_id" UUID NOT NULL,
    "term" TEXT NOT NULL,
    "definition" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "steps" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "breakdown_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "breakdown_id" UUID NOT NULL,
    "question" TEXT NOT NULL,
    "options" TEXT[],
    "correct_option_index" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcards" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "lesson_id" UUID NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "example" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flashcards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "flashcard_id" UUID NOT NULL,
    "rating" "flashcard_rating" NOT NULL,
    "ease_factor" DOUBLE PRECISION NOT NULL DEFAULT 2.5,
    "interval_days" INTEGER NOT NULL DEFAULT 1,
    "repetition_count" INTEGER NOT NULL DEFAULT 0,
    "last_reviewed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "next_review_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "flashcard_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "subject_id" UUID,
    "title" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "conversation_id" UUID NOT NULL,
    "role" "message_role" NOT NULL,
    "content" TEXT NOT NULL,
    "feedback" "message_feedback",
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_activities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon_name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_achievements" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "achievement_id" UUID NOT NULL,
    "earned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "profiles_email_key" ON "profiles"("email");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_username_key" ON "profiles"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_stats_profile_id_key" ON "user_stats"("profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_profile_id_key" ON "user_preferences"("profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_name_key" ON "subjects"("name");

-- CreateIndex
CREATE INDEX "idx_subjects_category" ON "subjects"("category");

-- CreateIndex
CREATE INDEX "idx_subjects_order" ON "subjects"("order");

-- CreateIndex
CREATE INDEX "idx_chapters_subject_id_order" ON "chapters"("subject_id", "order");

-- CreateIndex
CREATE INDEX "idx_lessons_chapter_id_order" ON "lessons"("chapter_id", "order");

-- CreateIndex
CREATE INDEX "idx_enrollments_subject_id" ON "enrollments"("subject_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_enrollments_profile_subject" ON "enrollments"("profile_id", "subject_id");

-- CreateIndex
CREATE INDEX "idx_lesson_progress_lesson_id" ON "lesson_progress"("lesson_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_lesson_progress_profile_lesson" ON "lesson_progress"("profile_id", "lesson_id");

-- CreateIndex
CREATE UNIQUE INDEX "breakdown_contents_lesson_id_key" ON "breakdown_contents"("lesson_id");

-- CreateIndex
CREATE INDEX "idx_concepts_breakdown_id_order" ON "concepts"("breakdown_id", "order");

-- CreateIndex
CREATE INDEX "idx_terms_breakdown_id_order" ON "terms"("breakdown_id", "order");

-- CreateIndex
CREATE INDEX "idx_steps_breakdown_id_order" ON "steps"("breakdown_id", "order");

-- CreateIndex
CREATE INDEX "idx_quiz_questions_breakdown_id_order" ON "quiz_questions"("breakdown_id", "order");

-- CreateIndex
CREATE INDEX "idx_flashcards_lesson_id" ON "flashcards"("lesson_id");

-- CreateIndex
CREATE INDEX "idx_flashcard_reviews_profile_next_review" ON "flashcard_reviews"("profile_id", "next_review_at");

-- CreateIndex
CREATE INDEX "idx_flashcard_reviews_flashcard_id" ON "flashcard_reviews"("flashcard_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_flashcard_reviews_profile_flashcard" ON "flashcard_reviews"("profile_id", "flashcard_id");

-- CreateIndex
CREATE INDEX "idx_conversations_profile_id" ON "conversations"("profile_id");

-- CreateIndex
CREATE INDEX "idx_conversations_subject_id" ON "conversations"("subject_id");

-- CreateIndex
CREATE INDEX "idx_messages_conversation_id" ON "messages"("conversation_id");

-- CreateIndex
CREATE INDEX "idx_user_activities_profile_occurred" ON "user_activities"("profile_id", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_name_key" ON "achievements"("name");

-- CreateIndex
CREATE INDEX "idx_user_achievements_achievement_id" ON "user_achievements"("achievement_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_user_achievements_profile_achievement" ON "user_achievements"("profile_id", "achievement_id");

-- AddForeignKey
ALTER TABLE "user_stats" ADD CONSTRAINT "user_stats_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_chapter_id_fkey" FOREIGN KEY ("chapter_id") REFERENCES "chapters"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "breakdown_contents" ADD CONSTRAINT "breakdown_contents_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concepts" ADD CONSTRAINT "concepts_breakdown_id_fkey" FOREIGN KEY ("breakdown_id") REFERENCES "breakdown_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "terms" ADD CONSTRAINT "terms_breakdown_id_fkey" FOREIGN KEY ("breakdown_id") REFERENCES "breakdown_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "steps" ADD CONSTRAINT "steps_breakdown_id_fkey" FOREIGN KEY ("breakdown_id") REFERENCES "breakdown_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_breakdown_id_fkey" FOREIGN KEY ("breakdown_id") REFERENCES "breakdown_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_reviews" ADD CONSTRAINT "flashcard_reviews_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_reviews" ADD CONSTRAINT "flashcard_reviews_flashcard_id_fkey" FOREIGN KEY ("flashcard_id") REFERENCES "flashcards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_activities" ADD CONSTRAINT "user_activities_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ==============================================================================
-- 1. SUPABASE AUTH INTEGRATION (FOREIGN KEY)
-- ==============================================================================

-- Enforce foreign key relation between public.profiles and Supabase internal auth.users
ALTER TABLE "public"."profiles"
  ADD CONSTRAINT "profiles_id_fkey"
  FOREIGN KEY ("id") REFERENCES "auth"."users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ==============================================================================
-- 2. DOMAIN CHECK CONSTRAINTS
-- ==============================================================================

-- User stats boundaries
ALTER TABLE "public"."user_stats"
  ADD CONSTRAINT "chk_user_stats_xp" CHECK ("xp" >= 0),
  ADD CONSTRAINT "chk_user_stats_level" CHECK ("level" >= 1),
  ADD CONSTRAINT "chk_user_stats_streak" CHECK ("streak" >= 0),
  ADD CONSTRAINT "chk_user_stats_longest_streak" CHECK ("longest_streak" >= "streak"),
  ADD CONSTRAINT "chk_user_stats_success_rate" CHECK ("review_success_rate" >= 0.0 AND "review_success_rate" <= 100.0);

-- Flashcard reviews (SM-2 parameter boundaries and timestamp coherence)
ALTER TABLE "public"."flashcard_reviews"
  ADD CONSTRAINT "chk_flashcard_reviews_ease_factor" CHECK ("ease_factor" >= 1.3),
  ADD CONSTRAINT "chk_flashcard_reviews_interval_days" CHECK ("interval_days" >= 1),
  ADD CONSTRAINT "chk_flashcard_reviews_repetition_count" CHECK ("repetition_count" >= 0),
  ADD CONSTRAINT "chk_flashcard_reviews_review_dates" CHECK ("next_review_at" >= "last_reviewed_at");

-- Quiz questions (cardinality: at least 2 options; correct index strictly within array bounds)
ALTER TABLE "public"."quiz_questions"
  ADD CONSTRAINT "chk_quiz_questions_options_min_elements" CHECK (cardinality("options") >= 2),
  ADD CONSTRAINT "chk_quiz_questions_correct_index_bounds" CHECK (
    "correct_option_index" >= 0 AND "correct_option_index" < cardinality("options")
  );

-- Lesson progress status/completion timestamp coherence
ALTER TABLE "public"."lesson_progress"
  ADD CONSTRAINT "chk_lesson_progress_completion_coherence" CHECK (
    ("status" = 'COMPLETED' AND "completed_at" IS NOT NULL AND ("started_at" IS NULL OR "completed_at" >= "started_at")) OR
    ("status" <> 'COMPLETED' AND "completed_at" IS NULL)
  );

-- Case normalization constraints on profiles
ALTER TABLE "public"."profiles"
  ADD CONSTRAINT "chk_profiles_email_lowercase" CHECK ("email" = lower("email")),
  ADD CONSTRAINT "chk_profiles_username_lowercase" CHECK ("username" = lower("username"));

-- ==============================================================================
-- 3. SIGNUP PROVISIONING & EMAIL SYNCHRONIZATION TRIGGERS
-- ==============================================================================

-- A. Automated Signup Provisioning Function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_raw_username text;
  v_clean_username text;
  v_candidate_username text;
  v_display_name text;
  v_suffix int := 0;
  v_profile_inserted boolean := false;
BEGIN
  -- Email is strictly required by the application's email-based signup flow
  IF new.email IS NULL OR trim(new.email) = '' THEN
    RAISE EXCEPTION 'Cannot provision profile: user email is missing or empty.';
  END IF;

  -- 1. Resolve display name using NULLIF so empty or whitespace-only strings fall through
  v_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(new.email, '@', 1)
  );

  -- 2. Derive and sanitize raw username base from metadata or email local-part
  v_raw_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    split_part(new.email, '@', 1)
  );

  -- Sanitize: lowercase, alphanumeric and underscores only
  v_clean_username := lower(regexp_replace(v_raw_username, '[^a-zA-Z0-9_]', '', 'g'));

  IF length(v_clean_username) < 3 THEN
    v_clean_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  END IF;

  v_candidate_username := v_clean_username;

  -- 4. Collision-safe username insertion loop handling concurrency
  WHILE NOT v_profile_inserted LOOP
    BEGIN
      INSERT INTO public.profiles (
        "id", "email", "display_name", "username", "role", "created_at", "updated_at"
      ) VALUES (
        new.id,
        lower(trim(new.email)),
        v_display_name,
        v_candidate_username,
        'USER'::public.role,
        now(),
        now()
      );
      v_profile_inserted := true;
    EXCEPTION
      WHEN unique_violation THEN
        -- If profile already exists for this user ID, break out cleanly
        IF EXISTS (SELECT 1 FROM public.profiles WHERE "id" = new.id) THEN
          v_profile_inserted := true;
        -- If the username was claimed concurrently by another signup, retry with an incremented suffix
        ELSIF EXISTS (SELECT 1 FROM public.profiles WHERE "username" = v_candidate_username) THEN
          v_suffix := v_suffix + 1;
          v_candidate_username := substr(v_clean_username, 1, 20) || '_' || v_suffix::text;
        ELSE
          -- Re-raise any other unique violation (such as duplicate email)
          RAISE;
        END IF;
    END;
  END LOOP;

  -- 5. Idempotently provision initial UserStats
  INSERT INTO public.user_stats (
    "id", "profile_id", "xp", "level", "streak", "longest_streak", "review_success_rate", "updated_at"
  ) VALUES (
    gen_random_uuid(),
    new.id,
    0,
    1,
    0,
    0,
    0.0,
    now()
  )
  ON CONFLICT ("profile_id") DO NOTHING;

  -- 6. Idempotently provision initial UserPreferences
  INSERT INTO public.user_preferences (
    "id", "profile_id", "daily_goal_minutes", "difficulty", "learning_styles", "timezone", "updated_at"
  ) VALUES (
    gen_random_uuid(),
    new.id,
    30,
    'MEDIUM'::public.difficulty,
    ARRAY[]::text[],
    'UTC',
    now()
  )
  ON CONFLICT ("profile_id") DO NOTHING;

  RETURN new;
END;
$$;

-- Restrict function execution permissions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;

-- Attach signup provisioning trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- B. Automated Email Synchronization Function
CREATE OR REPLACE FUNCTION public.handle_user_email_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (new.email IS DISTINCT FROM old.email AND new.email IS NOT NULL) THEN
    UPDATE public.profiles
    SET "email" = lower(trim(new.email)),
        "updated_at" = now()
    WHERE "id" = new.id;
  END IF;
  RETURN new;
END;
$$;

-- Restrict execution permissions
REVOKE ALL ON FUNCTION public.handle_user_email_change() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_user_email_change() TO supabase_auth_admin;

-- Attach email synchronization trigger
DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_email_change();

-- ==============================================================================
-- 4. ACCESS CONTROL: ROW LEVEL SECURITY & PERMISSION REVOCATION
-- ==============================================================================

-- A. Enable Row Level Security on all 20 tables
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_stats" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_preferences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."subjects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."chapters" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."lessons" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."enrollments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."lesson_progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."breakdown_contents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."concepts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."terms" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."steps" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."quiz_questions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."flashcards" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."flashcard_reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_activities" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."achievements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_achievements" ENABLE ROW LEVEL SECURITY;

-- B. Revoke all direct table grants from anon and authenticated roles
-- (Forces all application access through server-side Prisma; prevents client-side bypass)
REVOKE ALL ON TABLE "public"."profiles" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."user_stats" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."user_preferences" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."subjects" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."chapters" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."lessons" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."enrollments" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."lesson_progress" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."breakdown_contents" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."concepts" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."terms" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."steps" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."quiz_questions" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."flashcards" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."flashcard_reviews" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."conversations" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."messages" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."user_activities" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."achievements" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."user_achievements" FROM anon, authenticated;
