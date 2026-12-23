import type { APIRoute, GetStaticPaths } from 'astro';
import { siteCatalog } from '../../../siteCatalog';

export const getStaticPaths: GetStaticPaths = () =>
  siteCatalog().deliveries
    .filter(({ section }) => section === 'products')
    .map(({ slug, body }) => ({ params: { slug }, props: { body } }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
