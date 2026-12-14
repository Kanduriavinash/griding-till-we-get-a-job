# Week 1 — Learn the Foundations, Build Our First GPT

> **Mission:** Understand the technologies behind large language models, implement the core ideas ourselves, and finish the week with a tiny GPT-style language model plus the foundation of a useful personal AI assistant.

This folder is our study and implementation workspace for Week 1. Every topic should be learned in this order: understand the idea, work through a small example, implement it in Python, test it, and write down what we learned.

## The goal

We are following two complementary tracks:

1. **Build a tiny GPT from scratch:** implement tokenisation, embeddings, causal self-attention, Transformer blocks, next-token prediction, training and generation using Python and PyTorch.
2. **Build a practical personal assistant:** run an existing open-weight model locally, connect our own documents through RAG, and expose it through a simple application.

A tiny model trained in a week is an educational project, not a ChatGPT-scale foundation model. We will be transparent about model size, data, compute and evaluation.

## Learning principles

For every topic, answer these questions:

- What is it?
- Why do language models need it?
- How does it work internally?
- Can we explain it with a small real-world example?
- Can we implement a minimal version in Python?
- Can we test it and explain the output?

## Week 1 roadmap

| Day | Topics | Practical outcome |
|---|---|---|
| 1 | Mathematics, ML fundamentals, PyTorch | Tensor experiments and a simple neural-network training loop |
| 2 | NLP, tokenisation, BPE, embeddings | Text-to-token pipeline and dataset loader |
| 3 | Transformer architecture and attention | Self-attention and a Transformer block implemented in PyTorch |
| 4 | GPT architecture | A decoder-only GPT model with next-token prediction |
| 5 | Training and evaluation | Train a small model, save checkpoints, generate text and evaluate loss |
| 6 | Open-weight models, embeddings and RAG | A local model that can answer using our own documents |
| 7 | Application, testing and documentation | A working PersonalGPT prototype with a chat interface and API |

The schedule is a target, not a reason to rush. If a concept is not understood, spend more time on it.

## Folder structure

Each topic folder will contain a focused lesson, examples and exercises. We will add code as we implement concepts.

```text
Week-1/
├── README.md
├── 01-Mathematics/
├── 02-Machine-Learning/
├── 03-PyTorch/
├── 04-NLP/
├── 05-Transformers/
├── 06-Building-GPT/
├── 07-LLM-Training/
├── 08-Fine-Tuning-and-RAG/
├── 09-Inference/
└── 10-Deployment/
```

## 1. Mathematics for LLMs

Learn the numerical foundations used throughout neural networks.

| Topic | What to understand | Why it matters |
|---|---|---|
| Scalars, vectors, matrices and tensors | Numerical objects and their shapes | Neural networks represent and process information as tensors |
| Dot product | Multiply corresponding values and sum them | Used in attention score calculations |
| Matrix multiplication | Row-column multiplication | Core operation in neural-network layers |
| Probability and distributions | Likelihood and uncertainty | Model outputs represent possible next tokens |
| Softmax | Convert logits into a probability distribution | Used to interpret token scores |
| Derivatives and chain rule | How functions change | Foundation of gradient calculations |
| Gradients | Direction and rate of change | Tell training how parameters affect loss |
| Statistics | Mean, variance and standard deviation | Helps understand data and training behaviour |

Example: for vectors `a = [2, 3]` and `b = [4, 5]`, their dot product is `2×4 + 3×5 = 23`.

## 2. Machine Learning fundamentals

Understand how models learn patterns from examples.

- Machine learning, supervised learning and self-supervised learning.
- Datasets, samples and data splits.
- Model parameters versus hyperparameters.
- Neural networks, layers, weights and biases.
- Forward propagation.
- Loss functions and cross-entropy.
- Backpropagation and gradients.
- Gradient descent and optimisers.
- Epochs, batches and iterations.
- Overfitting, underfitting and generalisation.
- Training, validation and test sets.

Example: a model predicts a next token. Cross-entropy measures how well it assigned probability to the correct token. Backpropagation computes gradients, and an optimiser updates the weights.

## 3. PyTorch

PyTorch is our primary framework for implementing and training the model.

Learn:

- Tensors, dimensions, shapes, data types and devices.
- Tensor arithmetic, indexing, reshaping and matrix multiplication.
- Automatic differentiation with autograd.
- `torch.nn.Module` and the `forward()` method.
- `nn.Linear`, `nn.Embedding`, activation functions and dropout.
- Dataset and DataLoader.
- Loss functions and optimisers such as AdamW.
- Training and evaluation modes.
- Moving tensors and models between CPU and GPU.
- Saving and loading state dictionaries and checkpoints.

Mini experiment:

```python
import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()

print("Value:", y.item())
print("Gradient:", x.grad.item())  # 6.0
```

The derivative of `x²` is `2x`; at `x = 3`, the gradient is 6.

## 4. Natural Language Processing (NLP)

Learn how text becomes numerical input.

- Text normalisation and careful preprocessing.
- Tokenisation: words, subwords and byte-level tokens.
- Vocabulary and special tokens.
- Byte Pair Encoding (BPE).
- Encoding text into token IDs and decoding IDs into text.
- Token embeddings.
- Positional information.
- Semantic representations and similarity.
- Context windows and sequence length.
- Building and filtering a text dataset.

Example: a tokenizer may split “unbelievable” into smaller subword tokens. The exact split and IDs depend on the tokenizer.

## 5. Transformer architecture

Study the architecture used by modern GPT-style models.

- Sequence modelling and the Transformer idea.
- Query, Key and Value projections.
- Scaled dot-product attention.
- Attention masks and causal masking.
- Multi-head self-attention.
- Position embeddings or positional encodings.
- Feed-forward networks and activation functions.
- Residual connections.
- Layer normalization.
- Encoder-only, encoder-decoder and decoder-only designs.
- Why GPT uses causal, decoder-only attention.

Core attention equation:

`Attention(Q,K,V) = softmax(QKᵀ / √dₖ) V`

Understand each operation and tensor shape; do not just memorise the equation.

## 6. Building GPT from scratch

Combine the previous components into a small decoder-only language model.

- Model configuration: vocabulary size, context length, embedding dimension, layers and heads.
- Input and target sequences shifted by one token.
- Token embedding and positional embedding.
- Causal self-attention.
- Transformer block.
- Final normalisation and vocabulary projection.
- Logits and next-token prediction.
- Cross-entropy loss.
- Autoregressive text generation.

Example training pair:

`Input:  [I, love,]`

`Target: [love, coding]`

At each position, the model learns to predict the next token.

## 7. LLM training and evaluation

Learn the full training loop and how to tell whether learning is happening.

- Dataset preparation, quality, deduplication and licensing.
- Train/validation/test splits and data leakage.
- Sequence packing and batch construction.
- Next-token objective and cross-entropy.
- AdamW, learning rate and weight decay.
- Learning-rate schedules.
- Gradient zeroing, backpropagation and optimiser steps.
- Gradient clipping.
- Mixed precision where supported.
- Checkpointing and resuming.
- Training loss, validation loss and perplexity.
- Generation samples and qualitative evaluation.

A lower training loss alone does not prove the model is useful; check held-out data and actual generations.

## 8. Fine-tuning, RAG and assistant behaviour

These are separate ways of adapting a model.

### Prompting and system instructions
Give the model clear role, constraints, context and response format. Prompting changes the input, not the model weights.

### Embeddings and semantic search
An embedding model maps text into vectors. Similarity search can retrieve passages related to a question even when the wording differs.

### Retrieval-Augmented Generation (RAG)
1. Read our permitted documents.
2. Split them into chunks.
3. Embed each chunk.
4. Store vectors and source metadata.
5. Embed a user's question.
6. Retrieve relevant chunks.
7. Supply the retrieved evidence to the language model.
8. Generate an answer, ideally with source references.

RAG supplies information at answer time; it does not itself train the model.

### Fine-tuning and SFT
Supervised fine-tuning uses instruction/response examples to adapt model behaviour by updating parameters.

### LoRA and QLoRA
Parameter-efficient fine-tuning methods that train small adapter parameters. QLoRA combines quantisation of the base model with LoRA adapters to reduce memory requirements.

### Tool calling and memory
The model can request approved functions such as a calculator or search tool. The application validates arguments, executes the tool and returns results. Conversation memory should be explicit, scoped and privacy-aware.

## 9. Inference and text generation

Learn how a trained model produces text.

- Inference versus training.
- Autoregressive token generation.
- Greedy decoding.
- Sampling and temperature.
- Top-k and top-p sampling.
- Stop tokens and maximum generation length.
- KV cache.
- Quantisation and memory trade-offs.
- Latency, throughput and context limits.

Temperature changes sampling behaviour; it does not make the model more knowledgeable.

## 10. Deployment and application engineering

Connect model capabilities to a usable application.

- Hugging Face Transformers and model/tokenizer loading.
- Ollama or another supported local inference runtime.
- FastAPI endpoints and request validation.
- Streamlit chat interface and document upload.
- Streaming responses and chat history.
- Configuration and secrets management.
- Logging, error handling and tests.
- File access controls, privacy and prompt-injection defence.
- Git, GitHub, README and reproducible setup instructions.

## Recommended technology stack

| Tool | Role |
|---|---|
| Python | Main programming language |
| NumPy | Numerical experiments |
| PyTorch | Neural networks and our GPT |
| Hugging Face Tokenizers | Tokenisation |
| Hugging Face Transformers | Loading and using pretrained models |
| Sentence Transformers | Text embeddings |
| FAISS or Chroma | Vector retrieval |
| PEFT and TRL | LoRA and supervised fine-tuning |
| Ollama | Local model runtime |
| FastAPI | Backend API |
| Streamlit | Initial chat UI |
| Git and GitHub | Version control and documentation |

We will install each tool when it becomes relevant rather than installing everything on Day 1.

## Recommended learning resources

- [Andrej Karpathy — Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html)
- [PyTorch — Learn the Basics](https://docs.pytorch.org/tutorials/beginner/basics/intro.html)
- [Attention Is All You Need — original paper](https://arxiv.org/abs/1706.03762)
- [Karpathy — nanochat](https://github.com/karpathy/nanochat)
- [Hugging Face Learn](https://huggingface.co/learn)
- [Hugging Face Transformers documentation](https://huggingface.co/docs/transformers)

## Definition of done

By the end of this week, aim to:

- [ ] Explain vectors, matrices, tensors, gradients and loss.
- [ ] Implement a simple neural network in PyTorch.
- [ ] Tokenise text and prepare next-token examples.
- [ ] Implement causal self-attention.
- [ ] Build a decoder-only Transformer/GPT.
- [ ] Train a small model from random initialisation.
- [ ] Generate text and inspect training/validation loss.
- [ ] Run an open-weight model locally.
- [ ] Build a basic RAG pipeline over our own documents.
- [ ] Create a simple chat UI and backend.
- [ ] Document limitations, evaluation and setup.

## Ground rules

- Understand before copying code.
- Keep experiments small and reproducible.
- Record commands, outputs, errors and observations.
- Do not upload private documents, credentials, API keys or model files to GitHub.
- Check model and dataset licences before use.
- Distinguish clearly between our from-scratch educational GPT and the pretrained model powering the practical assistant.
- Do not claim a model is accurate or capable without evaluation.

**Our learning loop:** Learn → Explain it in our own words → Implement → Run → Test → Document → Commit.

Let's build the foundations properly, one concept at a time.
