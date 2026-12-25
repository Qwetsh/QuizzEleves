import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({ rpc: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), del: vi.fn() }));
vi.mock('../logic/supabaseClient.js', () => ({
  supabase: {
    rpc: h.rpc,
    auth: { signInWithPassword: h.signIn, signOut: h.signOut },
    from: () => ({ delete: () => ({ eq: () => ({ select: h.del }) }) }),
  },
}));
import { signInAdmin } from '../logic/adminAuth.js';
import { deleteQuestionRow } from '../logic/questionsConfig.js';

describe('connexion de l’éditeur de questions', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    h.signIn.mockResolvedValue({ data: { user: { email: 'prof@example.test' } }, error: null });
  });

  it('accepte un compte autorisé', async () => {
    h.rpc.mockResolvedValue({ data: true, error: null });
    expect(await signInAdmin(' prof@example.test ', 'x')).toBe('prof@example.test');
    expect(h.signIn).toHaveBeenCalledWith({ email: 'prof@example.test', password: 'x' });
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it('refuse et déconnecte un compte non autorisé', async () => {
    h.rpc.mockResolvedValue({ data: false, error: null });
    await expect(signInAdmin('eleve@example.test', 'x')).rejects.toThrow(/pas le droit/);
    expect(h.signOut).toHaveBeenCalled();
  });

  it('déconnecte aussi si la vérification des droits échoue', async () => {
    h.rpc.mockResolvedValue({ data: null, error: new Error('réseau') });
    await expect(signInAdmin('prof@example.test', 'x')).rejects.toThrow('réseau');
    expect(h.signOut).toHaveBeenCalled();
  });

  it('signale une suppression qui n’a rien effacé', async () => {
    h.del.mockResolvedValue({ data: [], error: null });
    await expect(deleteQuestionRow(1)).rejects.toThrow(/Rien n'a été supprimé/);
    h.del.mockResolvedValue({ data: [{ id: 1 }], error: null });
    await expect(deleteQuestionRow(1)).resolves.toBeUndefined();
  });
});
