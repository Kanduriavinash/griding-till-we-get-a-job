import type { RoadmapDefinition } from '../../types';

export const SPECIAL_AND_BEST_PRACTICE_ROADMAPS: RoadmapDefinition[] = [
  {
    id: 'build-llm',
    title: 'Build an LLM from Scratch',
    shortTitle: 'Build LLM',
    category: 'project',
    badge: 'Project #1',
    description: 'Your squad’s end-to-end roadmap to learn every math, ML, Python, PyTorch, and Transformer concept required to build a working LLM from scratch.',
    stages: [
      {
        id: 'llm-prep',
        label: 'Step 1 · Prerequisites',
        core: {
          id: 'llm-python-math',
          title: 'Python, NumPy & Core Math',
          description: 'Matrix multiplication, dot products, softmax, derivatives/chain rule, probability, and vectorized tensor ops.',
          keyTerms: ['MatMul', 'Dot Product', 'Chain Rule', 'Softmax'],
          resources: [
            { title: '3Blue1Brown: Neural Networks', url: 'https://www.3blue1brown.com/topics/neural-networks', type: 'video' },
            { title: 'NumPy Quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html', type: 'docs' },
          ],
        },
        leftBranches: [
          {
            id: 'llm-autograd',
            title: 'Autograd & Backpropagation',
            description: 'Build a tiny scalar autograd engine (micrograd) to truly understand computational graphs and gradients.',
            keyTerms: ['Computational Graph', 'Gradient', 'Backprop'],
            resources: [{ title: 'Karpathy: micrograd', url: 'https://github.com/karpathy/micrograd', type: 'course' }],
          },
        ],
        rightBranches: [
          {
            id: 'llm-pytorch',
            title: 'PyTorch Tensors & nn.Module',
            description: 'Shapes, broadcasting, GPU/CPU devices, autograd, datasets, DataLoaders, and optimizers.',
            keyTerms: ['Tensor Shapes', 'Broadcasting', 'AdamW'],
            resources: [{ title: 'PyTorch Tutorials', url: 'https://pytorch.org/tutorials/', type: 'docs' }],
          },
        ],
      },
      {
        id: 'llm-data',
        label: 'Step 2 · Text to Numbers',
        core: {
          id: 'llm-tokenization',
          title: 'Tokenization (Char & BPE)',
          description: 'Convert raw text into integer token IDs. Start with char-level, then implement Byte-Pair Encoding (BPE).',
          keyTerms: ['Vocabulary', 'BPE', 'tiktoken', 'Special Tokens'],
          resources: [{ title: 'Karpathy: minbpe', url: 'https://github.com/karpathy/minbpe', type: 'course' }],
        },
        leftBranches: [
          {
            id: 'llm-embeddings',
            title: 'Token & Positional Embeddings',
            description: 'Map token IDs to dense vectors and inject order via learned positions or RoPE (Rotary Embeddings).',
            keyTerms: ['Embedding Table', 'Positional Encoding', 'RoPE'],
          },
        ],
        rightBranches: [
          {
            id: 'llm-batching',
            title: 'Next-Token Dataset & Batching',
            description: 'Create `(input, target)` shifted windows of context length `T` across batches `B` (`B x T`).',
            keyTerms: ['Context Window', 'Causal Shift', 'DataLoader'],
          },
        ],
      },
      {
        id: 'llm-arch',
        label: 'Step 3 · Transformer Architecture',
        core: {
          id: 'llm-attention',
          title: 'Scaled Dot-Product Self-Attention',
          description: 'Queries, Keys, Values (Q/K/V), causal mask so tokens only attend to the past, softmax weights, and multi-head attention.',
          keyTerms: ['Q, K, V', 'Causal Mask', 'Multi-Head Attention'],
          resources: [{ title: 'Attention Is All You Need (Paper)', url: 'https://arxiv.org/abs/1706.03762', type: 'article' }],
        },
        leftBranches: [
          {
            id: 'llm-ffn',
            title: 'Feed-Forward Network (MLP)',
            description: 'Two linear layers with GELU / SwiGLU non-linearity applied independently to every token position.',
            keyTerms: ['GELU', 'SwiGLU', 'Expansion 4x'],
          },
        ],
        rightBranches: [
          {
            id: 'llm-residuals',
            title: 'LayerNorm / RMSNorm & Residuals',
            description: 'Pre-norm residual connections stabilize gradients so deep Transformer stacks actually train cleanly.',
            keyTerms: ['Residual Stream', 'LayerNorm', 'RMSNorm'],
          },
        ],
      },
      {
        id: 'llm-train',
        label: 'Step 4 · Training & Generation',
        core: {
          id: 'llm-training-loop',
          title: 'Pre-Training Loop & Cross-Entropy',
          description: 'Forward pass -> logits -> cross-entropy loss -> backward -> gradient clipping -> AdamW step + cosine LR schedule.',
          keyTerms: ['Cross-Entropy', 'Perplexity', 'LR Warmup', 'Clip Grad'],
          resources: [{ title: 'Karpathy: nanoGPT', url: 'https://github.com/karpathy/nanoGPT', type: 'course' }],
        },
        leftBranches: [
          {
            id: 'llm-sampling',
            title: 'Autoregressive Decoding & Sampling',
            description: 'Generate text token-by-token using temperature, top-k, top-p (nucleus sampling), and KV-cache.',
            keyTerms: ['Temperature', 'Top-k / Top-p', 'KV Cache'],
          },
        ],
        rightBranches: [
          {
            id: 'llm-eval',
            title: 'Checkpointing & Evaluation',
            description: 'Track train vs val loss curves, catch overfitting, save model weights, and benchmark sample quality.',
            keyTerms: ['Train/Val Loss', 'Overfitting', 'Checkpoints'],
          },
        ],
      },
      {
        id: 'llm-post',
        label: 'Step 5 · Post-Training & Beyond',
        core: {
          id: 'llm-sft',
          title: 'Instruction Fine-Tuning (SFT / LoRA)',
          description: 'Turn a base completion model into a helpful assistant using chat templates, SFT datasets, and parameter-efficient LoRA.',
          keyTerms: ['Chat Template', 'SFT', 'LoRA', 'DPO/RLHF'],
          resources: [{ title: 'Hugging Face LLM Course', url: 'https://huggingface.co/learn/llm-course/', type: 'course' }],
        },
      },
    ],
  },
  {
    id: 'api-security',
    title: 'API Security',
    shortTitle: 'API Security',
    category: 'best-practice',
    description: 'Practical checklist to protect REST, GraphQL, and internal APIs from common vulnerabilities.',
    officialUrl: 'https://roadmap.sh/best-practices/api-security',
    stages: [
      {
        id: 'apisec-auth',
        core: {
          id: 'apisec-authn',
          title: 'Authentication & Access Control',
          description: 'Verify every request, avoid BOLA/IDOR, enforce role/owner checks on every resource endpoint.',
          keyTerms: ['BOLA/IDOR', 'JWT', 'OAuth 2.0', 'RBAC'],
          resources: [{ title: 'OWASP API Top 10', url: 'https://owasp.org/API-Security/', type: 'docs' }],
        },
        leftBranches: [{ id: 'apisec-rate', title: 'Rate Limiting & Input Validation', description: 'Throttle abuse per IP/user and validate all query/body payloads with strict schemas.', keyTerms: ['Rate Limit', 'Allowlist', 'Zod/Pydantic'] }],
        rightBranches: [{ id: 'apisec-headers', title: 'HTTPS, CORS & Secrets', description: 'Enforce TLS, restrict CORS origins, rotate API keys, and never commit secrets.', keyTerms: ['CORS', 'TLS', 'Secret Scanning'] }],
      },
    ],
  },
  {
    id: 'backend-performance',
    title: 'Backend Performance',
    shortTitle: 'Perf',
    category: 'best-practice',
    description: 'Find bottlenecks, cut latency, optimize database queries, cache smartly, and scale APIs reliably.',
    officialUrl: 'https://roadmap.sh/best-practices/backend-performance',
    stages: [
      {
        id: 'bp-core',
        core: {
          id: 'bp-measure',
          title: 'Measure First (Profiling & Tracing)',
          description: 'Track P50/P95/P99 latency, throughput, CPU/memory profiles, and slow SQL queries before optimizing.',
          keyTerms: ['P95/P99', 'Profiling', 'OpenTelemetry'],
          resources: [{ title: 'roadmap.sh: Backend Performance', url: 'https://roadmap.sh/best-practices/backend-performance', type: 'docs' }],
        },
        leftBranches: [{ id: 'bp-db', title: 'Fix N+1 & Add Proper Indexes', description: 'Batch queries, inspect EXPLAIN ANALYZE, pool connections, and paginate large lists.', keyTerms: ['N+1 Query', 'Indexes', 'Cursor Pagination'] }],
        rightBranches: [{ id: 'bp-cache', title: 'Caching, Compression & Async Jobs', description: 'Redis cache hot reads, gzip/brotli responses, and offload slow work to queues.', keyTerms: ['Redis', 'Brotli', 'Async Queue'] }],
      },
    ],
  },
];
