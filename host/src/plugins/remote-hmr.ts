import type { Plugin } from 'vite';

interface RemoteHMROptions {
  remoteUrl: string;
  checkInterval?: number;
}

export function remoteHMRPlugin(options: RemoteHMROptions): Plugin {
  const { remoteUrl, checkInterval = 1000 } = options;
  let lastModified: string | null = null;
  
  return {
    name: 'remote-hmr',
    configureServer(server) {
      // Polling para detectar cambios en el remote
      const checkRemoteChanges = async () => {
        try {
          const response = await fetch(remoteUrl, { 
            method: 'HEAD',
            cache: 'no-cache'
          });
          const currentModified = response.headers.get('last-modified') || 
                                response.headers.get('etag') || 
                                Date.now().toString();
          
          if (lastModified && lastModified !== currentModified) {
            console.log('🔄 Remote MFE updated, triggering reload...');
            server.ws.send({
              type: 'full-reload'
            });
          }
          
          lastModified = currentModified;
        } catch (error) {
          // Silently ignore connection errors
        }
      };
      
      // Iniciar polling cuando se conecte el primer cliente
      let intervalId: NodeJS.Timeout | null = null;
      
      server.ws.on('connection', () => {
        if (!intervalId) {
          intervalId = setInterval(checkRemoteChanges, checkInterval);
          console.log(`🚀 Started remote HMR polling for ${remoteUrl}`);
        }
      });
      
      // Limpiar cuando se cierre el servidor
      server.ws.on('close', () => {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      });
    }
  };
}