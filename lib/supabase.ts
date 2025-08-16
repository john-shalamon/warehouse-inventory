import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://nlmiabrvflvunreknpwe.supabase.co"
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sbWlhYnJ2Zmx2dW5yZWtucHdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5Mjk3NDEsImV4cCI6MjA3MDUwNTc0MX0.FJpYkeeU6UFKJmbsfnS0HdTLmAtT0edNdHmGxQHLXC8"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
