import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { PDFPreview } from '@/components/PDFPreview';
import { FileActionButtons } from '@/components/FileActionButtons';
import { PDFFile } from '@/types';
import { PDFService } from '@/services/pdfService';
import { PDFToImageService } from '@/services/pdfToImageService';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { File, Paths } from 'expo-file-system';

export const PDFToJPG: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [convertedImages, setConvertedImages] = useState<string[]>([]);
  const [zipUri, setZipUri] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [renderingPages, setRenderingPages] = useState<number[]>([]);
  const [pdfBase64, setPdfBase64] = useState<string>('');
  const webViewRefs = useRef<{ [key: number]: WebView }>({});
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
      resetState();
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      isMounted.current = true;
      return () => {
        isMounted.current = false;
        resetState();
      };
    }, [])
  );

  const resetState = () => {
    setProcessing(false);
    setProgress(0);
    setRenderingPages([]);
    setConvertedImages([]);
    setZipUri(null);
    setPdfBase64('');
    setPageCount(null);
  };

  const handleFileSelected = async (selectedFile: PDFFile) => {
    clearError();
    setFile(selectedFile);
    setConvertedImages([]);
    setRenderingPages([]);
    setZipUri(null);

    try {
      const count = await PDFService.getPageCount(selectedFile.uri);
      if (count > 20) {
        setPageCount(null);
        setError('PDF to JPG supports up to 20 pages. Please select a PDF with 20 pages or fewer.');
        return;
      }
      setPageCount(count);
    } catch (e: any) {
      setError(e?.message || 'Unable to read PDF. Please try another file.');
    }
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      clearError();
      setProcessing(true);
      setProgress(0);
      setConvertedImages([]);

      // Get page count (should already be validated on selection, but re-check defensively)
      const count = await PDFService.getPageCount(file.uri);
      if (count > 20) {
        setProcessing(false);
        setRenderingPages([]);
        setConvertedImages([]);
        setPageCount(null);
        setPdfBase64('');
        setError('PDF to JPG supports up to 20 pages. Please select a PDF with 20 pages or fewer.');
        return;
      }
      const cappedCount = Math.min(count, 20);
      setPageCount(cappedCount);
      setProgress(5);

      // Get PDF as base64
      const fileObj = new File(file.uri);
      const base64 = await fileObj.base64();
      setPdfBase64(base64);

      // Initialize images array
      setConvertedImages(Array(cappedCount).fill(null));
      setZipUri(null);

      // Start rendering all pages
      setRenderingPages(Array.from({ length: cappedCount }, (_, i) => i + 1));
      setProgress(10);

      // Images will be collected as WebViews render them
      // We'll wait for all pages to render
    } catch (error: any) {
      setError(error.message || 'Failed to convert PDF to images');
      setProcessing(false);
    }
  };

  const handleDownloadAll = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }
    clearError();
    const images = convertedImages.filter(Boolean);
    if (!images.length) {
      setError('No images to download');
      return;
    }
    try {
      setZipping(true);
      const baseName = file.name.replace(/\.pdf$/i, '') || 'pdf';
      const zipName = `${baseName}.zip`;
      const zipPath = await PDFToImageService.createZipFromImages(images, zipName, baseName);
      setZipUri(zipPath);
      clearError();
    } catch (err: any) {
      console.error('Failed to create ZIP', err);
      setError(err?.message || 'Failed to create ZIP file');
    } finally {
      setZipping(false);
    }
  };

  const handleWebViewMessage = async (pageNum: number, event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'image' && data.pageNumber === pageNum) {
        const base64Data = data.imageData.split(',')[1];
        const baseName = file?.name.replace(/\.pdf$/i, '') || 'pdf';
        const fileName = `${baseName}_image_${pageNum}.jpg`;
        const targetFile = new File(Paths.cache, fileName);

        try {
          targetFile.create({ intermediates: true, overwrite: true });
        } catch (e) {
          // continue even if create warns
          console.warn('Create warning while saving image', e);
        }

        targetFile.write(base64Data, { encoding: 'base64' as const });
        
        setConvertedImages((prev) => {
          if (!isMounted.current) return prev;
          const newImages = [...prev];
          newImages[pageNum - 1] = targetFile.uri;
          const completedCount = newImages.filter(Boolean).length;
          
          // Check if all pages are done
          if (completedCount === pageCount) {
            setProgress(100);
            setProcessing(false);
            setRenderingPages([]);
          } else {
            setProgress(10 + (completedCount / (pageCount || 1)) * 90);
          }
          
          return newImages;
        });
      } else if (data.type === 'error') {
        console.error(`Error rendering page ${pageNum}:`, data.error);
        setError(`Failed to render page ${pageNum}: ${data.error}`);
        setProcessing(false);
      }
    } catch (error) {
      console.error('Error processing image from WebView:', error);
      setError(`Error processing page ${pageNum}`);
    }
  };

  const createWebViewHTML = (pdfBase64: string, pageNumber: number, totalPages: number) => {
    const dataUri = `data:application/pdf;base64,${pdfBase64}`;
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
          <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
          <style>
            body { margin: 0; padding: 0; background: white; }
            canvas { display: block; max-width: 100%; height: auto; }
            #loading { text-align: center; padding: 20px; }
          </style>
        </head>
        <body>
          <div id="loading">Rendering page ${pageNumber} of ${totalPages}...</div>
          <canvas id="pdfCanvas"></canvas>
          <script>
            const canvas = document.getElementById('pdfCanvas');
            const ctx = canvas.getContext('2d');
            const loadingDiv = document.getElementById('loading');
            
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            
            const loadingTask = pdfjsLib.getDocument('${dataUri}');
            loadingTask.promise.then(function(pdf) {
              pdf.getPage(${pageNumber}).then(function(page) {
                const viewport = page.getViewport({ scale: 2.0 });
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                
                const renderContext = {
                  canvasContext: ctx,
                  viewport: viewport
                };
                
                page.render(renderContext).promise.then(function() {
                  loadingDiv.style.display = 'none';
                  const imageData = canvas.toDataURL('image/jpeg', 0.95);
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'image',
                    pageNumber: ${pageNumber},
                    imageData: imageData
                  }));
                }).catch(function(error) {
                  console.error('Render error:', error);
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'error',
                    pageNumber: ${pageNumber},
                    error: error.message
                  }));
                });
              }).catch(function(error) {
                console.error('Page error:', error);
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'error',
                  pageNumber: ${pageNumber},
                  error: error.message
                }));
              });
            }).catch(function(error) {
              console.error('PDF load error:', error);
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'error',
                pageNumber: ${pageNumber},
                error: error.message
              }));
            });
          </script>
        </body>
      </html>
    `;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Convert</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary, marginTop: 8 }]}>{file.name}</Text>
          )}
          {file && (
            <PDFPreview fileUri={file.uri} fileName={file.name} />
          )}
        </Card>

        {processing && (
          <Card>
            <ProgressBar progress={progress} label={`Converting PDF to images... (${renderingPages.length} pages)`} />
            {renderingPages.length > 0 && (
              <Text style={[styles.renderingInfo, { color: colors.textSecondary }]}>
                Rendering pages: {renderingPages.join(', ')}
              </Text>
            )}
          </Card>
        )}

        {/* Hidden WebViews for rendering PDF pages */}
        {file && processing && pageCount && pdfBase64 && 
          Array.from({ length: pageCount }, (_, i) => {
            const pageNum = i + 1;
            return (
              <View key={pageNum} style={styles.hiddenWebView}>
                <WebView
                  ref={(ref) => {
                    if (ref) webViewRefs.current[pageNum] = ref;
                  }}
                  source={{ 
                    html: createWebViewHTML(
                      pdfBase64,
                      pageNum,
                      pageCount
                    )
                  }}
                  onMessage={(event) => handleWebViewMessage(pageNum, event)}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  style={styles.webview}
                />
              </View>
            );
          })
        }

        {convertedImages.length > 0 && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              {convertedImages.filter(Boolean).length} image(s) converted!
            </Text>
            {pageCount && pageCount > 1 && (
              <Text style={[styles.zipInfo, { color: colors.textSecondary }]}>
                Multiple pages detected. Images are named: {file?.name.replace(/\.pdf$/i, '')}_image_1.jpg, {file?.name.replace(/\.pdf$/i, '')}_image_2.jpg, etc.
              </Text>
            )}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagePreview}>
              {convertedImages.filter(Boolean).map((uri, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri }} style={styles.image} />
                  <FileActionButtons 
                    fileUri={uri} 
                    fileName={`${file?.name.replace(/\.pdf$/i, '')}_image_${index + 1}.jpg`} 
                    isImage={true} 
                  />
                </View>
              ))}
            </ScrollView>
            {!zipUri && (
            <Button
              title={'Zip All Images'}
              onPress={handleDownloadAll}
              loading={zipping}
              disabled={zipping || convertedImages.filter(Boolean).length === 0}
              style={styles.downloadAllButton}
            />
            )}
            {zipUri && (
              <FileActionButtons
                fileUri={zipUri}
                fileName={`${file?.name.replace(/\.pdf$/i, '') || 'pdf'}.zip`}
              />
            )}
          </Card>
        )}

        <Button
          title="Convert to Images"
          onPress={handleConvert}
          disabled={!file || processing}
          loading={processing}
          style={styles.button}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  fileName: {
    fontSize: 14,
    marginTop: 8,
  },
  button: {
    marginTop: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  zipInfo: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  imagePreview: {
    marginTop: 12,
  },
  imageContainer: {
    marginRight: 12,
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 300,
    borderRadius: 8,
    marginBottom: 8,
  },
  downloadAllButton: {
    marginTop: 16,
  },
  hiddenWebView: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    pointerEvents: 'none',
  },
  webview: {
    width: 800,
    height: 1200,
  },
  renderingInfo: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
});
