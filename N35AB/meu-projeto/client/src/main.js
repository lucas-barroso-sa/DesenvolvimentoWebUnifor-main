// Importa CSS e JS do Bootstrap diretamente da node_modules
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';

// Importa estilos customizados
import './style.css';
import './theme.css';

// Importa sistema de autenticação
import { mostrarTelaLogin, isAutenticado } from './auth.js';

// Inicializa aplicação
if (isAutenticado()) {
  // Carrega dashboard se já estiver autenticado
  import('./dashboard.js');
} else {
  // Mostra tela de login
  mostrarTelaLogin();
}

// Exporta função para recarregar após login
export function recarregarAplicacao() {
  if (isAutenticado()) {
    // Recarrega a página para inicializar dashboard
    window.location.reload();
  }
}
