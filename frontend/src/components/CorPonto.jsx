import { corHex } from '../formatar.js';

// Bolinha com a cor + o nome da cor por escrito (nunca só a cor, para ser acessível).
export default function CorPonto({ cor, rotulo = true }) {
  return (
    <span className="cor-ponto-wrap">
      <span className="cor-ponto" style={{ background: corHex(cor) }} aria-hidden="true" />
      {rotulo && <span>{cor}</span>}
    </span>
  );
}
