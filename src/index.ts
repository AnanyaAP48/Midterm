import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { doctorApp } from './doctor/index.js';
import './database.js'; // Initialize database

const app = new Hono();

app.route('/api/doctors', doctorApp);

serve({ fetch: app.fetch, port: 5000 });