// The members example on the server: a page of the table straight from Postgres (search, sort and pages are the
// database's work), and the page's first data, fetched before it renders and sent along with it, under the key the
// members table reads, so the browser shows it without fetching again.
import 'server-only';

import type { QueryClient } from '@tanstack/react-query';
import { createLoader } from 'nuqs/server';

import { type DataTableQueryState, dataTableQueryKey, dataTableRequestParams, dataTableSearchParams } from '@hooks/shared';

import { type Member, type MemberRole, MEMBERS_PAGE_SIZE, MEMBERS_QUERY_KEY } from '@api/handlers/members';
import type { Database, PaginatedResult } from '@app-types';

import { createServerSupabase } from './supabase';

type Row = Pick<Database['public']['Tables']['members']['Row'], 'id' | 'name' | 'email' | 'role' | 'joined_at'>;

const COLUMNS = 'id, name, email, role, joined_at';
const SORTABLE = { name: 'name', email: 'email', role: 'role', joinedAt: 'joined_at' } as const;
const LARGEST_PAGE = 100;

const toMember = ({ joined_at: joinedAt, ...row }: Row): Member => ({ ...row, joinedAt });

const escaped = (text: string, signs: RegExp) => text.replaceAll(signs, String.raw`\$&`);

/** A search for exactly what was typed: `%`, `_` and `\` mean themselves, and the quotes keep commas and brackets inside. */
const pattern = (term: string) => `"%${escaped(escaped(term, /[\\%_]/g), /["\\]/g)}%"`;

/** The page the kit table's query string asks for (page, pageSize, search, sort=field:asc|desc). */
export async function listMembers(params: URLSearchParams): Promise<PaginatedResult<Member>> {
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1);
  const pageSize = Math.min(LARGEST_PAGE, Math.max(1, Math.trunc(Number(params.get('pageSize'))) || MEMBERS_PAGE_SIZE));
  const term = (params.get('search') ?? '').trim();
  const [field = '', direction] = (params.get('sort') ?? 'name:asc').split(':');
  const column = Object.hasOwn(SORTABLE, field) ? SORTABLE[field as keyof typeof SORTABLE] : SORTABLE.name;

  let query = (await createServerSupabase()).from('members').select(COLUMNS, { count: 'exact' });
  if (term) query = query.or(`name.ilike.${pattern(term)},email.ilike.${pattern(term)}`);
  // The id settles ties, so nobody shows on two pages.
  const { data, error, count } = await query
    .order(column, { ascending: direction !== 'desc' })
    .order('id')
    .range((page - 1) * pageSize, page * pageSize - 1);
  // A page past the end: the table moves to the last one.
  if (error && error.code !== 'PGRST103') throw error;
  const total = count ?? 0;
  return { data: (data ?? []).map(toMember), pagination: { page, pageSize, total, totalPage: Math.ceil(total / pageSize) } };
}

export async function addMember(member: { name: string; email: string; role: MemberRole }): Promise<Member | 'taken'> {
  const { data, error } = await (await createServerSupabase()).from('members').insert(member).select(COLUMNS).single();
  if (error?.code === '23505') return 'taken';
  if (error) throw error;
  return toMember(data);
}

const loadTableState = createLoader(dataTableSearchParams(MEMBERS_PAGE_SIZE));

type SearchParams = URLSearchParams | Record<string, string | string[] | undefined>;

/**
 * Prefetches the page of members the URL asks for (page, search) into `client`. A failed fetch isn't cached, so the
 * table fetches it again in the browser and shows its own error.
 */
export async function prefetchMembers(client: QueryClient, searchParams: SearchParams): Promise<DataTableQueryState> {
  const state = loadTableState(searchParams);
  await client.prefetchQuery({
    queryKey: dataTableQueryKey(MEMBERS_QUERY_KEY, state),
    queryFn: () => listMembers(new URLSearchParams(dataTableRequestParams(state))),
  });
  return state;
}
