export type ExplainDepth = 'shallow' | 'deep' | 'super';

export type ExplainRequest = {
  word: string;
  context: string;
  depth?: ExplainDepth;
};
