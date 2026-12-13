import {createRoot} from 'react-dom/client';import {HashRouter} from 'react-router-dom';
import App from './App';import {StoreProvider} from './context/Store';import './styles/main.css';import Boundary from './components/Boundary';
createRoot(document.getElementById('root')).render(<Boundary><HashRouter><StoreProvider><App/></StoreProvider></HashRouter></Boundary>);
