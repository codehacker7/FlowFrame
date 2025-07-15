import structlog
import hashlib
import os
from typing import List, Dict, Any, Optional, Union, BinaryIO
from io import BytesIO
import aiofiles
import tempfile
import uuid

# Document processing imports
import PyPDF2
from docx import Document
from pptx import Presentation
import openpyxl
from PIL import Image

# LangChain imports for text processing
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document as LangChainDocument

# Local imports
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.config import Config

logger = structlog.get_logger()

class DocumentProcessor:
    """
    Handles document processing, text extraction, and chunking
    """
    
    def __init__(self):
        self.config = Config()
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.config.CHUNK_SIZE,
            chunk_overlap=self.config.CHUNK_OVERLAP,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""]
        )
        logger.info("DocumentProcessor initialized")
    
    def generate_file_hash(self, content: bytes) -> str:
        """Generate MD5 hash for file content to detect duplicates"""
        return hashlib.md5(content).hexdigest()
    
    def validate_file_type(self, content_type: str) -> bool:
        """Validate if file type is supported"""
        return (content_type in self.config.SUPPORTED_TEXT_TYPES or 
                content_type in self.config.SUPPORTED_IMAGE_TYPES)
    
    def validate_file_size(self, content: bytes, content_type: str) -> bool:
        """Validate file size based on type"""
        size = len(content)
        
        if content_type in self.config.SUPPORTED_IMAGE_TYPES:
            return size <= self.config.get_max_image_size_bytes()
        else:
            return size <= self.config.get_max_file_size_bytes()
    
    async def extract_text_from_pdf(self, content: bytes) -> str:
        """Extract text from PDF file"""
        try:
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_file:
                temp_file.write(content)
                temp_file.flush()
                
                text = ""
                with open(temp_file.name, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)
                    for page in pdf_reader.pages:
                        text += page.extract_text() + "\n"
                
                os.unlink(temp_file.name)
                return text.strip()
                
        except Exception as e:
            logger.error("Error extracting text from PDF", error=str(e))
            raise ValueError(f"Failed to extract text from PDF: {str(e)}")
    
    async def extract_text_from_docx(self, content: bytes) -> str:
        """Extract text from Word document"""
        try:
            with tempfile.NamedTemporaryFile(suffix='.docx', delete=False) as temp_file:
                temp_file.write(content)
                temp_file.flush()
                
                doc = Document(temp_file.name)
                text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
                
                os.unlink(temp_file.name)
                return text.strip()
                
        except Exception as e:
            logger.error("Error extracting text from DOCX", error=str(e))
            raise ValueError(f"Failed to extract text from Word document: {str(e)}")
    
    async def extract_text_from_pptx(self, content: bytes) -> str:
        """Extract text from PowerPoint presentation"""
        try:
            with tempfile.NamedTemporaryFile(suffix='.pptx', delete=False) as temp_file:
                temp_file.write(content)
                temp_file.flush()
                
                prs = Presentation(temp_file.name)
                text_runs = []
                
                for slide in prs.slides:
                    for shape in slide.shapes:
                        if hasattr(shape, "text"):
                            text_runs.append(shape.text)
                
                os.unlink(temp_file.name)
                return "\n".join(text_runs).strip()
                
        except Exception as e:
            logger.error("Error extracting text from PPTX", error=str(e))
            raise ValueError(f"Failed to extract text from PowerPoint: {str(e)}")
    
    async def extract_text_from_xlsx(self, content: bytes) -> str:
        """Extract text from Excel file"""
        try:
            with tempfile.NamedTemporaryFile(suffix='.xlsx', delete=False) as temp_file:
                temp_file.write(content)
                temp_file.flush()
                
                workbook = openpyxl.load_workbook(temp_file.name)
                text_parts = []
                
                for sheet_name in workbook.sheetnames:
                    sheet = workbook[sheet_name]
                    sheet_text = f"Sheet: {sheet_name}\n"
                    
                    for row in sheet.iter_rows(values_only=True):
                        row_text = "\t".join([str(cell) if cell is not None else "" for cell in row])
                        if row_text.strip():
                            sheet_text += row_text + "\n"
                    
                    text_parts.append(sheet_text)
                
                os.unlink(temp_file.name)
                return "\n\n".join(text_parts).strip()
                
        except Exception as e:
            logger.error("Error extracting text from XLSX", error=str(e))
            raise ValueError(f"Failed to extract text from Excel file: {str(e)}")
    
    async def process_image(self, content: bytes, filename: str) -> str:
        """Process image file - extract basic metadata"""
        try:
            image = Image.open(BytesIO(content))
            
            # Extract basic image information
            info = {
                "filename": filename,
                "format": image.format,
                "size": f"{image.width}x{image.height}",
                "mode": image.mode
            }
            
            # Try to extract EXIF data if available
            if hasattr(image, '_getexif') and image._getexif():
                exif = image._getexif()
                if exif:
                    info["has_exif"] = True
            
            return f"Image: {filename}\nFormat: {info['format']}\nSize: {info['size']}\nMode: {info['mode']}"
            
        except Exception as e:
            logger.error("Error processing image", error=str(e))
            return f"Image file: {filename} (could not process image details)"
    
    async def extract_text(self, content: bytes, content_type: str, filename: str) -> str:
        """Extract text from various file types"""
        try:
            if content_type == 'text/plain':
                return content.decode('utf-8', errors='ignore')
            
            elif content_type == 'text/markdown':
                return content.decode('utf-8', errors='ignore')
            
            elif content_type == 'application/pdf':
                return await self.extract_text_from_pdf(content)
            
            elif content_type in ['application/msword', 
                                'application/vnd.openxmlformats-officedocument.wordprocessingml.document']:
                return await self.extract_text_from_docx(content)
            
            elif content_type in ['application/vnd.ms-powerpoint',
                                'application/vnd.openxmlformats-officedocument.presentationml.presentation']:
                return await self.extract_text_from_pptx(content)
            
            elif content_type == 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                return await self.extract_text_from_xlsx(content)
            
            elif content_type in self.config.SUPPORTED_IMAGE_TYPES:
                return await self.process_image(content, filename)
            
            else:
                raise ValueError(f"Unsupported content type: {content_type}")
                
        except Exception as e:
            logger.error("Error extracting text", content_type=content_type, error=str(e))
            raise
    
    def chunk_text(self, text: str, metadata: Dict[str, Any] = None) -> List[LangChainDocument]:
        """Split text into chunks using LangChain text splitter"""
        try:
            if not text.strip():
                return []
            
            # Split text into chunks
            chunks = self.text_splitter.split_text(text)
            
            # Create LangChain documents with metadata
            documents = []
            for i, chunk in enumerate(chunks):
                chunk_metadata = {
                    "chunk_index": i,
                    "total_chunks": len(chunks),
                    **(metadata or {})
                }
                
                documents.append(LangChainDocument(
                    page_content=chunk,
                    metadata=chunk_metadata
                ))
            
            return documents
            
        except Exception as e:
            logger.error("Error chunking text", error=str(e))
            raise
    
    async def process_document(self, 
                             content: bytes, 
                             filename: str, 
                             content_type: str,
                             collection_type: str = "documents",
                             additional_metadata: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Complete document processing pipeline
        
        Args:
            content: Raw file content
            filename: Original filename
            content_type: MIME type
            collection_type: Type of collection for categorization
            additional_metadata: Additional metadata to include
            
        Returns:
            Processed document with chunks and metadata
        """
        try:
            # Validate file
            if not self.validate_file_type(content_type):
                raise ValueError(f"Unsupported file type: {content_type}")
            
            if not self.validate_file_size(content, content_type):
                max_size = (self.config.MAX_IMAGE_SIZE_MB if content_type in self.config.SUPPORTED_IMAGE_TYPES 
                           else self.config.MAX_FILE_SIZE_MB)
                raise ValueError(f"File too large. Maximum size: {max_size}MB")
            
            # Generate file hash for duplicate detection
            file_hash = self.generate_file_hash(content)
            
            # Extract text
            extracted_text = await self.extract_text(content, content_type, filename)
            
            # Prepare metadata
            base_metadata = {
                "filename": filename,
                "content_type": content_type,
                "file_hash": file_hash,
                "file_size": len(content),
                "collection_type": collection_type,
                "document_id": str(uuid.uuid4()),
                "processed_at": str(os.times().elapsed)
            }
            
            if additional_metadata:
                base_metadata.update(additional_metadata)
            
            # Chunk the text
            chunks = self.chunk_text(extracted_text, base_metadata)
            
            result = {
                "document_id": base_metadata["document_id"],
                "filename": filename,
                "content_type": content_type,
                "file_hash": file_hash,
                "extracted_text": extracted_text,
                "chunks": chunks,
                "metadata": base_metadata,
                "chunk_count": len(chunks)
            }
            
            logger.info(
                "Document processed successfully",
                filename=filename,
                content_type=content_type,
                chunks=len(chunks),
                text_length=len(extracted_text)
            )
            
            return result
            
        except Exception as e:
            logger.error("Error processing document", filename=filename, error=str(e))
            raise 