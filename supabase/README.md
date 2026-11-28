# Supabase project

Project ref: `zobtzwpuciucgvyqvgvo`.

The production project already contains the original `laptopguard_schema` migration (version `20261127130307`) and the incremental migrations in this folder. Before enabling Supabase preview-branch automation, pull and commit the original baseline migration from the linked production database with the Supabase CLI (`supabase db pull`) so a fresh branch can reconstruct the complete schema. Keep this folder at the repository root; the Supabase GitHub Integration working directory is `.`.

The browser app uses only the public publishable key in `js/supabase.js`. Never put a service-role or secret key in frontend files.
