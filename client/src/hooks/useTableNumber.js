import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useCart } from './useCart';

const TABLE_STORAGE_KEY = 'restaurant_table_number';
const TABLE_TOKEN_KEY = 'restaurant_table_token';

export function useTableNumber() {
  const [searchParams] = useSearchParams();
  const { bindTable } = useCart();

  const urlTableParam = searchParams.get('table');
  const [state, setState] = useState({
    tableNumber: null,
    loading: true,
    error: null,
    isValid: false,
  });

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function resolveAndValidate() {
      const candidateRaw =
        urlTableParam !== null ? urlTableParam : sessionStorage.getItem(TABLE_STORAGE_KEY);

      if (!candidateRaw || !String(candidateRaw).trim()) {
        if (!active) return;
        setState({
          tableNumber: null,
          loading: false,
          error: 'No table number detected. Please scan the QR code placed on your table to start ordering.',
          isValid: false,
        });
        return;
      }

      const parsed = Number(candidateRaw);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        if (urlTableParam !== null) {
          sessionStorage.removeItem(TABLE_STORAGE_KEY);
          sessionStorage.removeItem(TABLE_TOKEN_KEY);
        }
        if (!active) return;
        setState({
          tableNumber: null,
          loading: false,
          error: `"${candidateRaw}" is not a valid table number. Please scan your table's QR code again.`,
          isValid: false,
        });
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const res = await apiFetch(`/tables/${parsed}/validate`, { signal: controller.signal });
        if (!active) return;
        sessionStorage.setItem(TABLE_STORAGE_KEY, String(parsed));
        if (res.tableToken) {
          sessionStorage.setItem(TABLE_TOKEN_KEY, res.tableToken);
        }
        bindTable(parsed);
        setState({
          tableNumber: parsed,
          loading: false,
          error: null,
          isValid: true,
        });
      } catch (err) {
        if (!active || err.name === 'AbortError') return;
        sessionStorage.removeItem(TABLE_STORAGE_KEY);
        sessionStorage.removeItem(TABLE_TOKEN_KEY);
        setState({
          tableNumber: null,
          loading: false,
          error:
            err.message ||
            `Table ${parsed} could not be verified. Please scan a valid table QR code.`,
          isValid: false,
        });
      }
    }

    resolveAndValidate();

    return () => {
      active = false;
      controller.abort();
    };
  }, [urlTableParam, bindTable]);

  return state;
}
