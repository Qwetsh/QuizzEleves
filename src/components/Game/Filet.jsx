// Retient une panne de la partie 3D et prévient : le jeu repasse alors en classique.
import { Component } from 'react';

export default class Filet extends Component {
  constructor(p) { super(p); this.state = { rompu: false }; }
  static getDerivedStateFromError() { return { rompu: true }; }
  componentDidCatch(e) { console.error('[monde3d]', e); this.props.surPanne(); }
  render() { return this.state.rompu ? null : this.props.children; }
}
