import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { MergePDF } from '@/screens/tools/MergePDF';
import { SplitPDF } from '@/screens/tools/SplitPDF';
import { CompressPDF } from '@/screens/tools/CompressPDF';
import { RotatePDF } from '@/screens/tools/RotatePDF';
import { OrganizePDF } from '@/screens/tools/OrganizePDF';
import { JPGToPDF } from '@/screens/tools/JPGToPDF';
import { PDFToJPG } from '@/screens/tools/PDFToJPG';
import { WatermarkPDF } from '@/screens/tools/WatermarkPDF';
import { PageNumbersPDF } from '@/screens/tools/PageNumbersPDF';
import { CropPDF } from '@/screens/tools/CropPDF';
import { ProtectPDF } from '@/screens/tools/ProtectPDF';
import { UnlockPDF } from '@/screens/tools/UnlockPDF';
import { ToolId } from '@/types';

export default function ToolScreen() {
  const { id } = useLocalSearchParams<{ id: ToolId }>();

  const renderTool = () => {
    switch (id) {
      case 'merge':
        return <MergePDF />;
      case 'split':
        return <SplitPDF />;
      case 'compress':
        return <CompressPDF />;
      case 'rotate':
        return <RotatePDF />;
      case 'organize':
        return <OrganizePDF />;
      case 'jpg-to-pdf':
        return <JPGToPDF />;
      case 'pdf-to-jpg':
        return <PDFToJPG />;
      case 'watermark':
        return <WatermarkPDF />;
      case 'page-numbers':
        return <PageNumbersPDF />;
      case 'crop':
        return <CropPDF />;
      case 'protect':
        return <ProtectPDF />;
      case 'unlock':
        return <UnlockPDF />;
      default:
        return null;
    }
  };

  return renderTool();
}

