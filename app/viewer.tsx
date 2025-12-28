import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { ArrowLeft, FileText, RefreshCw, ExternalLink } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { usePDF } from '@/contexts/PDFContext';
import { RecentFiles } from '@/services/recentFiles';
import { formatFileSize } from '@/utils/files';
import { PDFFile } from '@/types';

export default function PDFViewerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const { setCurrentFile } = usePDF();
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uri = useMemo(() => (Array.isArray(params.uri) ? params.uri[0] : params.uri), [params.uri]);
  const name = useMemo(
    () => (Array.isArray(params.name) ? params.name[0] : params.name) || 'Document.pdf',
    [params.name]
  );
  const size = useMemo(() => {
    const raw = Array.isArray(params.size) ? params.size[0] : params.size;
    return raw ? Number(raw) : undefined;
  }, [params.size]);

  const loadPDF = useCallback(async () => {
    if (!uri) {
      setError('No file to display.');
      setLoading(false);
      return;
    }

    try {
      const fsFile = new File(uri);
      if (!fsFile.exists) {
        setError('File not found.');
        setLoading(false);
        return;
      }

      const base64 = await fsFile.base64();
      setPdfBase64(base64);

      const file: PDFFile = { uri, name, size };
      setCurrentFile(file);
      await RecentFiles.add(file);
    } catch (err) {
      console.error('Failed to load PDF', err);
      setError('Unable to open this PDF.');
    } finally {
      setLoading(false);
    }
  }, [name, setCurrentFile, size, uri]);

  useEffect(() => {
    loadPDF();
  }, [loadPDF]);

  const retry = () => {
    setError(null);
    setLoading(true);
    setPdfBase64(null);
    loadPDF();
  };

  const openExternally = useCallback(async () => {
    if (!uri) return;
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Open ${name}`,
        });
      } else {
        setError('Sharing is not available on this device');
      }
    } catch (err) {
      console.error('Failed to open PDF externally:', err);
      setError('Unable to open PDF in external viewer');
    }
  }, [uri, name]);

  const pdfHtml = useMemo(() => {
    if (!pdfBase64) return '';
    const dataUri = `data:application/pdf;base64,${pdfBase64}`;
    
    // Use PDF.js for in-app rendering on all platforms
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes" />
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            html, body {
              width: 100%;
              height: 100%;
              overflow: auto;
              background: ${colors.surface};
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            #pdf-container {
              width: 100%;
              min-height: 100%;
              padding: 16px;
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 16px;
            }
            .page-canvas {
              max-width: 100%;
              height: auto;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              background: white;
              margin-bottom: 16px;
            }
            #loading {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              text-align: center;
              color: ${colors.textSecondary};
              font-size: 14px;
            }
            #error {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              text-align: center;
              color: ${colors.text};
              font-size: 14px;
              padding: 20px;
              max-width: 80%;
              display: none;
            }
          </style>
        </head>
        <body>
          <div id="loading">Loading PDF...</div>
          <div id="error"></div>
          <div id="pdf-container"></div>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
          <script>
            (function() {
              const base64 = '${pdfBase64}';
              const container = document.getElementById('pdf-container');
              const loading = document.getElementById('loading');
              const errorDiv = document.getElementById('error');
              
              function showError(msg) {
                loading.style.display = 'none';
                errorDiv.style.display = 'block';
                errorDiv.textContent = 'Error: ' + msg;
                if (window.ReactNativeWebView) {
                  window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'pdf_error', error: msg }));
                }
              }
              
              function renderPage(pdf, pageNum) {
                return pdf.getPage(pageNum).then(function(page) {
                  const viewport = page.getViewport({ scale: 2.0 });
                  const canvas = document.createElement('canvas');
                  const context = canvas.getContext('2d');
                  canvas.className = 'page-canvas';
                  canvas.width = viewport.width;
                  canvas.height = viewport.height;
                  
                  return page.render({
                    canvasContext: context,
                    viewport: viewport
                  }).promise.then(function() {
                    container.appendChild(canvas);
                    return pageNum < pdf.numPages ? renderPage(pdf, pageNum + 1) : Promise.resolve();
                  });
                });
              }
              
              try {
                if (typeof pdfjsLib === 'undefined') {
                  showError('PDF.js library failed to load');
                  return;
                }
                
                pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                
                // Convert base64 to Uint8Array
                const binary = atob(base64);
                const len = binary.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                  bytes[i] = binary.charCodeAt(i);
                }
                
                pdfjsLib.getDocument({ data: bytes }).promise
                  .then(function(pdf) {
                    loading.style.display = 'none';
                    return renderPage(pdf, 1);
                  })
                  .catch(function(err) {
                    showError(err?.message || String(err));
                  });
              } catch (err) {
                showError(err?.message || String(err));
              }
            })();
          </script>
        </body>
      </html>
    `;
  }, [colors.surface, colors.text, pdfBase64]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.iconButton, { borderColor: colors.border, backgroundColor: colors.surface }]}
          activeOpacity={0.8}
        >
          <ArrowLeft size={18} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerMeta}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {formatFileSize(size)}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.externalIconButton, { borderColor: colors.border, backgroundColor: colors.surface }]}
            onPress={openExternally}
            activeOpacity={0.7}
          >
            <ExternalLink size={18} color={colors.primary} />
          </TouchableOpacity>
          <View style={[styles.badge, { backgroundColor: `${colors.primary}18` }]}>
            <FileText size={14} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>PDF</Text>
          </View>
        </View>
      </View>

      <View style={[styles.viewer, { backgroundColor: colors.surface }]}>
        {loading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>Loading PDF...</Text>
          </View>
        )}
        {error && (
          <View style={styles.stateContainer}>
            <Text style={[styles.stateText, { color: colors.text }]}>{error}</Text>
            <View style={styles.errorActions}>
              <TouchableOpacity
                style={[styles.retryButton, { borderColor: colors.border }]}
                onPress={retry}
              >
                <RefreshCw size={16} color={colors.text} />
                <Text style={[styles.retryText, { color: colors.text }]}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.externalButton, { backgroundColor: colors.primary }]}
                onPress={openExternally}
              >
                <ExternalLink size={16} color="#FFFFFF" />
                <Text style={[styles.externalText, { color: '#FFFFFF' }]}>Open Externally</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {!loading && !error && pdfHtml && (
          <WebView
            source={{ html: pdfHtml }}
            style={styles.webview}
            originWhitelist={['*']}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowFileAccess
            allowUniversalAccessFromFileURLs
            mixedContentMode="always"
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'pdf_error') {
                  console.error('PDF rendering error:', data.error);
                  setError(`Unable to render PDF: ${data.error}`);
                }
              } catch (e) {
                // Ignore non-JSON messages
              }
            }}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView error:', nativeEvent);
              setError('Failed to load PDF viewer');
            }}
            onHttpError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView HTTP error:', nativeEvent);
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerMeta: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  viewer: {
    flex: 1,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  retryText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  externalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  externalText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  externalIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginRight: 8,
  },
});

