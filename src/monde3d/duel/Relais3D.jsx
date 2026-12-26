// La vue du duelliste en ligne, en affichage 3D : elle ne dessine rien, elle confie ses commandes à l'arène.
// Si l'arène n'est pas là (panne, chargement), la vue classique reprend sa place.
import { useEffect } from 'react';
import DuelRaceView from '../../components/Online/DuelRaceView';
import { useCommandes } from './commandes';

export default function Relais3D({ echec, ...props }) {
  const vivant = useCommandes((s) => s.vivant);
  useEffect(() => { useCommandes.setState({ cmd: props }); });
  useEffect(() => () => useCommandes.setState({ cmd: null }), []);
  return vivant ? null : <DuelRaceView {...props} />;
}
