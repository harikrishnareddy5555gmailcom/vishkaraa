-- Enable Supabase Realtime replication for the new tracking and callback tables
-- Run this script in your Supabase SQL Editor to enable zero-latency websocket updates!

BEGIN;
  -- Add page_views to supabase_realtime publication
  ALTER PUBLICATION supabase_realtime ADD TABLE public.page_views;

  -- Add lead_callbacks to supabase_realtime publication
  ALTER PUBLICATION supabase_realtime ADD TABLE public.lead_callbacks;
COMMIT;
