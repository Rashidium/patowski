import type { APIRoute, GetStaticPaths } from 'astro';
import { siteCatalog } from '../../../siteCatalog';

export const getStaticPaths: GetStaticPaths = () =>
  siteCatalog().drafts
    .filter(({ section }) => section === 'products')
    .map(({ body }) => ({ params: { file: 'app' }, props: { body } }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
