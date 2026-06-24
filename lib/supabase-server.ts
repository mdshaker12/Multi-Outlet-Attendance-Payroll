// lib/supabase-server.ts
import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '../types/supabase'; // generated via supabase CLI

export const createSupabaseServerClient = () =>
  createServerComponentClient<Database>({ cookies });