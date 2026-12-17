-- Ensure service_role has explicit table privileges on all Bloom V1 tables
grant usage on schema public to service_role;
grant all on public.contacts, public.questionnaire_responses, public.consents, public.events, public.privacy_requests to service_role;
