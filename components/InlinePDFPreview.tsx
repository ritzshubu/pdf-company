import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { File } from 'expo-file-system';
import { Eye, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { useRouter } from 'expo-router';

interface InlinePDFPreviewProps {
  fileUri: string;
  fileName?: string;
  onOpenFullView?: () => void;
  height?: number;
}

export const InlinePDFPreview: React.FC<InlinePDFPreviewProps> = ({
  fileUri,
  fileName,
  onOpenFullView,
  height = 400,
}) => {
  const { colors } = useTheme();
  const router = useRouter();
  const [pdfBase64, setPdfBase64] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadPDF = async () => {
      try {
        const fsFile = new File(fileUri);
        if (fsFile.exists) {
          const base64 = await fsFile.base64();
          setPdfBase64(base64);
        }
      } catch (err) {
        console.error('Failed to load PDF for preview:', err);
      } finally {
        setLoading(false);
      }
    };

    if (fileUri) {
      loadPDF();
    }
  }, [fileUri]);

  const handleOpenFullView = () => {
    if (onOpenFullView) {
      onOpenFullView();
    } else {
      router.push({
        pathname: '/viewer',
        params: {
          uri: fileUri,
          name: fileName || 'Document.pdf',
        },
      });
    }
  };

  const pdfHtml = React.useMemo(() => {
    if (!pdfBase64) return '';
    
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
            html {
              width: 100%;
              height: auto;
              min-height: 100%;
              overflow-y: auto;
              overflow-x: hidden;
              -webkit-overflow-scrolling: touch;
            }
            body {
              width: 100%;
              height: auto;
              min-height: 100%;
              overflow-y: auto;
              overflow-x: hidden;
              -webkit-overflow-scrolling: touch;
              background: ${colors.surface};
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              position: relative;
            }
            #pdf-container {
              width: 100%;
              min-height: 100%;
              padding: 12px;
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 12px;
            }
            .page-canvas {
              max-width: 100%;
              height: auto;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              background: white;
              margin-bottom: 12px;
            }
            #loading {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              text-align: center;
              color: ${colors.textSecondary};
              font-size: 14px;
              z-index: 1000;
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
              z-index: 1000;
            }
          </style>
        </head>
        <body>
          <div id="loading">Loading preview...</div>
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
              }
              
              function renderPage(pdf, pageNum) {
                return pdf.getPage(pageNum).then(function(page) {
                  const viewport = page.getViewport({ scale: 1.5 });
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
                    // Render all pages for complete preview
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
  }, [colors.surface, colors.text, colors.textSecondary, pdfBase64]);

  if (!fileUri) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Preview</Text>
        <TouchableOpacity
          style={[styles.fullViewButton, { backgroundColor: `${colors.primary}15` }]}
          onPress={handleOpenFullView}
          activeOpacity={0.7}
        >
          <Eye size={16} color={colors.primary} />
          <Text style={[styles.fullViewText, { color: colors.primary }]}>Full View</Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.previewContainer, { height }]}>
        {loading && (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading preview...</Text>
          </View>
        )}
        {pdfHtml && !loading && (
          <WebView
            source={{ html: pdfHtml }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            originWhitelist={['*']}
            showsVerticalScrollIndicator={true}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={true}
            nestedScrollEnabled={true}
            bounces={false}
            overScrollMode="never"
            androidLayerType="hardware"
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  fullViewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  fullViewText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  previewContainer: {
    width: '100%',
    height: '100%',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
});

