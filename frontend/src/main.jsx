import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Simplified setup without Dynamic for now - let's use a simpler wallet connection
// import { DynamicContextProvider } from '@dynamic-labs/sdk-react'
// import { EthereumWalletConnectors } from '@dynamic-labs/ethereum'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
