This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

`.env.local` 파일에 다음 환경변수를 설정하세요:

```env
# AI Providers
REPLICATE_API_TOKEN=your_replicate_api_token
GOOGLE_GEMINI_API_KEY=your_google_gemini_api_key

# Supabase (아카이브 기능)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Archive Admin
ARCHIVE_PASSWORD=your_admin_password
```

## Supabase 설정 (아카이브 기능)

아카이브 기능을 사용하려면 Supabase 프로젝트 설정이 필요합니다.

### 1. Supabase 프로젝트 생성

[supabase.com](https://supabase.com)에서 새 프로젝트를 생성합니다.

### 2. 데이터베이스 테이블 생성

Supabase Dashboard > SQL Editor에서 다음 SQL을 실행합니다:

```sql
CREATE TABLE archives (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  original_image_url TEXT NOT NULL,
  generated_image_url TEXT NOT NULL,
  prompt TEXT NOT NULL,
  provider TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_archives_created_at ON archives(created_at DESC);
```

### 3. Storage 버킷 생성

Supabase Dashboard > Storage에서:

1. **New Bucket** 클릭
2. 이름: `archive-images`
3. **Public bucket** 체크 (이미지 공개 접근 필요)
4. 생성 완료

### 4. Storage 정책 설정

`archive-images` 버킷의 Policies에서 다음을 추가합니다:

- **SELECT (읽기)**: 모든 사용자 허용 — `true`
- **INSERT (쓰기)**: 서비스 역할만 허용 — 정책 없이 service_role_key로 접근

또는 SQL Editor에서:

```sql
CREATE POLICY "Public read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'archive-images');

CREATE POLICY "Service role insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'archive-images');

CREATE POLICY "Service role delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'archive-images');
```

### 5. 환경변수 설정

Supabase Dashboard > Settings > API에서:
- **Project URL** → `SUPABASE_URL`
- **service_role key** (secret) → `SUPABASE_SERVICE_ROLE_KEY`

Vercel에도 동일하게 환경변수를 추가합니다.

### 6. 아카이브 접속

`/archive` 경로로 접속하면 비밀번호 입력 후 관리자 갤러리를 확인할 수 있습니다.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.
