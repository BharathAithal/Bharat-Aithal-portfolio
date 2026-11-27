import { Router } from 'express';
import { getPortfolioBundle } from '../services/portfolioService';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.get('/portfolio', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data);
});

router.get('/profile', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.profile);
});

router.get('/contact', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.contact);
});

router.get('/research-areas', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.researchAreas);
});

router.get('/projects', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.projects);
});

router.get('/research-group', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.researchGroup);
});

router.get('/publications', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.publications);
});

router.get('/activities', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.professionalActivities);
});

router.get('/talks', async (_req, res) => {
  const { data, source } = await getPortfolioBundle();
  res.setHeader('X-Data-Source', source);
  res.json(data.talksAndTraining);
});

export default router;
