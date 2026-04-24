// import supabase from './supabaseConfig.js';

const SUPABASE_URL = "https://xcobhicbvsekwdgtwfze.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhjb2JoaWNidnNla3dkZ3R3ZnplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MjY2MzksImV4cCI6MjA5MjUwMjYzOX0.r-YVAebe-iec4IxHP-Qf7pe-19gCPLMQTU7l2qIhLE8";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default supabase;