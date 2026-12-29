import { supabase } from '@/integrations/supabase/client';
import { CalculatorInputs, CalculationResults } from '@/types/calculator';

const INPUTS_KEY = 'financial_calculator_inputs';
const RESULTS_KEY = 'financial_calculator_results';
const TYPE = 'financial_freedom';

/** Tells the dashboard's header and sidebar that the plan just changed */
export const PLAN_SAVED_EVENT = 'vinca:plan-saved';

/** Keeps the plan in this browser */
export const storeLocalPlan = (inputs: CalculatorInputs, results: CalculationResults) => {
  localStorage.setItem(INPUTS_KEY, JSON.stringify(inputs));
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
};

/**
 * The plan kept in this browser, only if its owner pressed Calculate. The
 * calculator page also stores numbers while they are being typed: without
 * results those are not a plan, so no score is shown for them.
 */
export const readLocalPlan = (): Partial<CalculatorInputs> | null => {
  const inputs = localStorage.getItem(INPUTS_KEY);
  if (!inputs || !localStorage.getItem(RESULTS_KEY)) return null;
  try {
    return JSON.parse(inputs);
  } catch {
    return null;
  }
};

/** On sign-out, so the next person on this device never sees these numbers */
export const clearLocalPlan = () => {
  localStorage.removeItem(INPUTS_KEY);
  localStorage.removeItem(RESULTS_KEY);
  sessionStorage.removeItem('ffr_pending_state');
};

/** Saves the plan to the account: updates the latest one, or adds the first */
export const savePlanToAccount = async (userId: string, inputs: CalculatorInputs, results: CalculationResults) => {
  try {
    const { data: latest, error: readError } = await supabase
      .from('user_calculations')
      .select('id')
      .eq('user_id', userId)
      .eq('calculation_type', TYPE)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (readError) throw readError;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const plan = { inputs, results } as any;
    const { error } = latest
      ? await supabase.from('user_calculations').update(plan).eq('id', latest.id)
      : await supabase.from('user_calculations').insert({ ...plan, user_id: userId, calculation_type: TYPE });
    if (error) throw error;
  } catch (error) {
    console.error('Plan not saved to the account:', error);
  }
};
