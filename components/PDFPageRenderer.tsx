import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { File, Paths } from 'expo-file-system';

interface PDFPageRendererProps {
  pdfUri: string;
  pageNumber: number;
  onImageGenerated?: (imageUri: string) => void;
  width?: number;
  height?: number;
}

export const PDFPageRenderer: React.FC<PDFPageRendererProps> = ({
  pdfUri,
  pageNumber,
  onImageGenerated,
  width = 800,
  height = 1200,
}) => {
  const webViewRef = useRef<WebView>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    // This is a placeholder - actual implementation would require
    // capturing the WebView content as an image
    // For now, we'll use a different approach
  }, [pdfUri, pageNumber]);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
        <style>
          body { margin: 0; padding: 0; }
          canvas { width: 100%; height: auto; }
        </style>
      </head>
      <body>
        <canvas id="pdfCanvas"></canvas>
        <script>
          const canvas = document.getElementById('pdfCanvas');
          const ctx = canvas.getContext('2d');
          
          pdfjsLib.getDocument('${pdfUri}').promise.then(function(pdf) {
            pdf.getPage(${pageNumber}).then(function(page) {
              const viewport = page.getViewport({ scale: 2.0 });
              canvas.height = viewport.height;
              canvas.width = viewport.width;
              
              const renderContext = {
                canvasContext: ctx,
                viewport: viewport
              };
              
              page.render(renderContext).promise.then(function() {
                const imageData = canvas.toDataURL('image/jpeg', 0.95);
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'image',
                  data: imageData
                }));
              });
            });
          });
        </script>
      </body>
    </html>
  `;

  const handleMessage = async (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data ?? '{}');
      if (data.type === 'image') {
        // Convert data URL to file
        const [, base64Data] = (data.data as string)?.split(',') ?? [];
        if (!base64Data) {
          console.warn('Invalid image data received from WebView');
          return;
        }

        const fileName = `page_${pageNumber}_${Date.now()}.jpg`;
        const file = new File(Paths.cache, fileName);

        file.write(base64Data, { encoding: 'base64' });
        const fileUri = file.uri;

        setImageUri(fileUri);
        if (onImageGenerated) {
          onImageGenerated(fileUri);
        }
      }
    } catch (error) {
      console.error('Error processing image:', error);
    }
  };

  return (
    <View style={[styles.container, { width, height }]}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});


