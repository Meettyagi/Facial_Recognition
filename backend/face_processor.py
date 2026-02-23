"""
Face processing module using InsightFace for detection and ArcFace embeddings.
All image processing happens in-memory only - images are NEVER stored.
"""
import cv2
import numpy as np
from insightface.app import FaceAnalysis
from sklearn.metrics.pairwise import cosine_similarity
from typing import Optional, Tuple
import io
from PIL import Image

class FaceProcessor:
    def __init__(self):
        """Initialize InsightFace with ArcFace model"""
        print("🔄 Initializing InsightFace (this may take a moment)...")
        
        # Initialize FaceAnalysis with ArcFace model
        # Using 'buffalo_l' which includes ArcFace for embeddings
        self.app = FaceAnalysis(
            name='buffalo_l',
            providers=['CPUExecutionProvider']  # Use CPU for dummy system
        )
        self.app.prepare(ctx_id=0, det_size=(640, 640))
        
        print("✅ InsightFace initialized successfully")
    
    def process_image_bytes(self, image_bytes: bytes) -> Optional[np.ndarray]:
        """
        Process image from bytes and extract facial embedding.
        Image is processed in-memory only and never saved to disk.
        
        Args:
            image_bytes: Raw image bytes from upload
            
        Returns:
            512-dimensional embedding as numpy array, or None if no face detected
        """
        try:
            # Convert bytes to numpy array (in-memory only)
            nparr = np.frombuffer(image_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if img is None:
                print("❌ Failed to decode image")
                return None
            
            # Detect and analyze faces
            faces = self.app.get(img)
            
            if len(faces) == 0:
                print("❌ No face detected in image")
                return None
            
            if len(faces) > 1:
                print(f"⚠️  Multiple faces detected ({len(faces)}), using the first one")
            
            # Get the first face's embedding
            face = faces[0]
            embedding = face.embedding  # 512-dimensional ArcFace embedding
            
            # Normalize the embedding (L2 normalization)
            embedding = embedding / np.linalg.norm(embedding)
            
            print(f"✅ Extracted embedding: shape={embedding.shape}, dtype={embedding.dtype}")
            
            # Image is automatically discarded after this function returns
            return embedding
            
        except Exception as e:
            print(f"❌ Error processing image: {str(e)}")
            return None
    
    @staticmethod
    def compute_similarity(embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """
        Compute cosine similarity between two embeddings.
        
        Args:
            embedding1: First 512-D embedding
            embedding2: Second 512-D embedding
            
        Returns:
            Similarity score between -1 and 1 (higher is more similar)
        """
        # Reshape for sklearn
        emb1 = embedding1.reshape(1, -1)
        emb2 = embedding2.reshape(1, -1)
        
        similarity = cosine_similarity(emb1, emb2)[0][0]
        return float(similarity)
    
    def find_best_match(
        self, 
        query_embedding: np.ndarray, 
        stored_embeddings: list,
        threshold: float = 0.5
    ) -> Tuple[Optional[str], float]:
        """
        Find the best matching face from stored embeddings.
        
        Args:
            query_embedding: The embedding to match
            stored_embeddings: List of dicts with 'id', 'embedding', 'user_id'
            threshold: Minimum similarity score to consider a match (default 0.5)
            
        Returns:
            Tuple of (matched_id, similarity_score) or (None, 0.0) if no match
        """
        if not stored_embeddings:
            print("⚠️  No stored embeddings to compare against")
            return None, 0.0
        
        best_match_id = None
        best_match_user_id = None
        best_similarity = 0.0
        
        for stored in stored_embeddings:
            similarity = self.compute_similarity(query_embedding, stored['embedding'])
            
            if similarity > best_similarity:
                best_similarity = similarity
                best_match_id = stored['id']
                best_match_user_id = stored.get('employee_id') or stored.get('user_id')
        
        if best_similarity >= threshold:
            print(f"✅ Match found! ID: {best_match_id}, UserID: {best_match_user_id}, Similarity: {best_similarity:.4f}")
            return best_match_user_id or best_match_id, best_similarity
        else:
            print(f"❌ No match found. Best similarity: {best_similarity:.4f} (threshold: {threshold})")
            return None, best_similarity

# Global instance
face_processor: Optional[FaceProcessor] = None

def get_face_processor() -> FaceProcessor:
    """Get or create the global FaceProcessor instance"""
    global face_processor
    if face_processor is None:
        face_processor = FaceProcessor()
    return face_processor
