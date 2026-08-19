export interface ChunkMetadata {
  sourcePath: string;
  chunkIndex: number;
  fileType: "pdf" | "txt" | "md";
}

export interface Chunk {
  id: string;
  text: string;
  metadata: ChunkMetadata;
}
