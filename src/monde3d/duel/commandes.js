// En ligne, le duelliste agit par des demandes envoyées à l'hôte (OnlineController). Relais3D les dépose ici
// et l'arène les utilise à la place des actions du store. `vivant` : l'arène est montée et tient l'écran.
import { create } from 'zustand';

export const useCommandes = create(() => ({ cmd: null, vivant: false }));
