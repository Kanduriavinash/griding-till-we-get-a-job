# Week 1 — Learn the Technologies Behind LLMs and Build Our Own

> **Our mission:** Learn the ideas and technologies behind large language models step by step, implement the important parts ourselves in Python, train a tiny GPT-style model from random initialisation, and build the foundation of a useful personal AI assistant.

This README is the complete Week 1 learning guide. Everything for this week belongs in this single document. We will not rush through topics just to finish a checklist. For every concept, we should understand what it is, why it exists, how it works, see a simple example, and then implement it.

---

# Before we begin: What does “build our own LLM” mean?

There are two related but different goals.

## Goal A — Build a tiny GPT from scratch

We will write the important building blocks ourselves:

- Prepare text data.
- Tokenise the text and convert it into token IDs.
- Create token embeddings and positional embeddings.
- Implement causal self-attention.
- Combine attention and feed-forward layers into Transformer blocks.
- Build a decoder-only GPT architecture.
- Train it to predict the next token.
- Save the trained parameters and generate text from the model.

For this educational model, we begin with randomly initialised weights. We are responsible for the architecture and training loop. A small model trained on a small dataset will demonstrate how a language model works, but it will not have the knowledge, reasoning ability or language quality of ChatGPT. Training a powerful, general-purpose foundation model requires far more data and compute.

## Goal B — Build a practical personal AI assistant

A tiny model trained in one week is unlikely to be useful as a general assistant. So, in parallel, we will learn how to use an existing open-weight model locally and make an application around it.

We can give that assistant:

- Our own instructions and response style.
- A searchable knowledge base made from documents we are allowed to use.
- Retrieval-Augmented Generation (RAG).
- Conversation history and carefully managed memory.
- Approved tools such as a calculator or a Python function.
- A chat interface and a backend API.

Using an existing model for this second track does not mean we trained that base model ourselves. We will clearly distinguish our from-scratch educational GPT from the pretrained model used by the practical assistant.

## Our learning method

For every topic, follow this cycle:

1. **Understand:** What is the concept?
2. **Purpose:** Why do language models need it?
3. **Internal working:** What calculations or steps happen?
4. **Example:** Work through a small example by hand.
5. **Implementation:** Write a small Python/PyTorch program.
6. **Experiment:** Change an input or parameter and observe what happens.
7. **Explain:** Write the idea in our own words before moving on.

---

# The seven-day roadmap

This is our target schedule. Some concepts may take more time than expected. Understanding matters more than racing through the list.

| Day | Main topics | What we should build |
|---|---|---|
| Day 1 | Mathematics, Machine Learning fundamentals and PyTorch basics | Tensor experiments, autograd experiments and a small neural network training loop |
| Day 2 | NLP, tokenisation, BPE, vocabulary and embeddings | Text-to-token pipeline and a dataset loader |
| Day 3 | Transformers, Query/Key/Value and attention | Self-attention and a Transformer block in PyTorch |
| Day 4 | GPT architecture and next-token prediction | A small decoder-only GPT model |
| Day 5 | Training, optimisation and evaluation | Train the tiny GPT, save checkpoints and generate text |
| Day 6 | Open-weight models, embeddings and RAG | A local model that can answer questions using our own documents |
| Day 7 | Application engineering, testing and deployment | A basic PersonalGPT prototype with a chat interface and backend |

The practical assistant track can use a pretrained model while our from-scratch GPT is being developed. Fine-tuning is optional and depends on our hardware, dataset and available time. We should prioritise a reliable, evaluated RAG workflow before attempting fine-tuning.

---

# PART 1 — Mathematics for LLMs

We do not need to become mathematicians, but we do need to understand the mathematical operations happening inside neural networks. A language model converts text into numbers and repeatedly performs operations on those numbers.

## 1.1 Scalars

A scalar is a single numerical value.

Examples:

- \`5\`
- \`-2.5\`
- \`0.01\`

In machine learning, a scalar could be a loss value, a learning rate or one individual parameter.

For example, if a training step produces a loss of \`0.42\`, that loss is a scalar.

**Why do we need it?** Many important quantities in training, such as loss and learning rate, are single numbers.

## 1.2 Vectors

A vector is an ordered collection of numbers.

Example:

\`[0.8, 0.3, 0.9]\`

A word or token can be represented by a vector called an embedding. In a real model, an embedding may contain hundreds or thousands of values.

For illustration, imagine a token has this three-dimensional representation:

\`coffee = [0.8, 0.3, 0.9]\`

These numbers are learned by the model. We should not assume that each individual dimension has a simple human-readable meaning.

**Why do we need vectors?** They give neural networks a numerical representation they can process.

## 1.3 Matrices

A matrix is a two-dimensional arrangement of numbers organised into rows and columns.

Example:

\`[[1, 2, 3], [4, 5, 6]]\`

This matrix has 2 rows and 3 columns, so its shape is \`(2, 3)\`.

A neural network's weight parameters are often stored in matrices. Matrix operations allow a model to transform many values efficiently.

## 1.4 Tensors

A tensor is a general numerical structure that can have zero, one, two or more dimensions.

- Zero dimensions: scalar.
- One dimension: vector.
- Two dimensions: matrix.
- Three or more dimensions: higher-dimensional tensor.

An LLM may process a batch of sequences using a tensor with dimensions representing:

\`(batch size, sequence length, embedding dimension)\`

For example:

\`(8, 128, 64)\`

means 8 sequences, 128 token positions per sequence and 64 values per token representation.

**Why do we need tensors?** PyTorch uses tensors to hold inputs, embeddings, attention values, weights, gradients and outputs.

## 1.5 Dot product

The dot product combines two vectors by multiplying corresponding elements and adding the results.

Let:

\`A = [2, 3]\`

\`B = [4, 5]\`

Then:

\`A · B = (2 × 4) + (3 × 5) = 8 + 15 = 23\`

The result is a single number.

**Why do we need it?** In self-attention, the dot product between a Query vector and Key vectors produces scores used to determine how much attention one token gives to other tokens.

## 1.6 Matrix multiplication

Matrix multiplication combines rows of the first matrix with columns of the second matrix.

For matrix multiplication to work, the number of columns in the first matrix must equal the number of rows in the second matrix.

If A has shape \`(2, 3)\` and B has shape \`(3, 4)\`, then A multiplied by B has shape \`(2, 4)\`.

A common neural-network transformation is:

\`Y = XW + b\`

- \`X\` is the input.
- \`W\` is a learned weight matrix.
- \`b\` is a bias.
- \`Y\` is the transformed output.

**Why do we need it?** Linear layers, attention projections and many other neural-network operations rely on matrix multiplication.

## 1.7 Probability

Probability describes how likely an outcome is. A probability is between 0 and 1, or between 0% and 100%.

A language model produces scores for possible next tokens. After converting those scores into a probability distribution, a simplified example might look like this:

| Candidate next token | Probability |
|---|---:|
| projects | 0.45 (45%) |
| models | 0.30 (30%) |
| applications | 0.15 (15%) |
| other | 0.10 (10%) |

These are illustrative probabilities, not values from a real model.

The model can choose the most likely token or sample from the distribution, depending on the generation method.

**Why do we need it?** Language generation is based on predicting a distribution over possible next tokens.

## 1.8 Logits

Logits are the raw numerical scores produced by a model before they are converted into probabilities.

For example:

\`[2.0, 1.0, 0.0]\`

These values are not probabilities. They can be positive or negative and do not have to sum to one.

**Why do we need them?** The final layer of a language model usually produces one logit for every token in its vocabulary.

## 1.9 Softmax

Softmax converts a list of logits into a probability distribution. The resulting values are between 0 and 1 and sum to 1.

For logits:

\`[2.0, 1.0, 0.0]\`

softmax produces approximately:

\`[0.665, 0.245, 0.090]\`

The first candidate receives the highest probability.

**Why do we need it?** It helps us interpret model scores as probabilities when generating or inspecting the next-token distribution. During training, cross-entropy loss is commonly computed directly from logits using a numerically stable implementation.

## 1.10 Derivatives

A derivative measures how much a function's output changes when its input changes.

For example:

\`y = x²\`

The derivative is:

\`dy/dx = 2x\`

At \`x = 3\`, the derivative is:

\`2 × 3 = 6\`

This means that near x = 3, a small change in x produces an approximately six-times-as-large change in y.

**Why do we need it?** Training requires knowing how the loss changes when a parameter changes.

## 1.11 Gradients

A gradient is a collection of derivatives for a function with respect to multiple variables.

A neural network may have thousands, millions or billions of trainable parameters. The loss has a derivative with respect to each parameter. Together, these derivatives form the gradient.

The gradient tells the optimiser how the loss changes as the parameters change.

**Why do we need it?** Backpropagation computes gradients, and the optimiser uses them to update the model's parameters.

## 1.12 Chain rule

The chain rule tells us how to differentiate a function made from multiple connected functions.

A neural network is a composition of many operations. The chain rule allows gradients to be propagated backward through those operations.

**Why do we need it?** Backpropagation applies the chain rule repeatedly to calculate how each parameter affects the final loss.

## 1.13 Statistics

Statistics helps us describe and understand data.

- **Mean:** the average value.
- **Variance:** a measure of how spread out values are around the mean.
- **Standard deviation:** the square root of variance, expressed in the same units as the values.
- **Distribution:** describes how values are spread across possible outcomes.

Example: if training losses over four checkpoints are \`0.9, 0.7, 0.5, 0.3\`, we can examine their trend and average. A decreasing training loss can indicate that the model is learning the training data, but we also need validation loss to check generalisation.

**Why do we need statistics?** It helps us understand datasets, model outputs, training behaviour and evaluation results.

---

# PART 2 — Machine Learning fundamentals

Machine Learning is a way of building systems that learn patterns from data rather than requiring us to write every rule manually.

A language model is trained to learn patterns in sequences of tokens. To understand that process, we need the following concepts.

## 2.1 What is Machine Learning?

In traditional programming, a developer writes rules and the computer follows them. In machine learning, we provide data and a learning algorithm that adjusts model parameters to perform a task.

Example: we give a spam classifier many emails labelled as spam or not spam. The model learns patterns that help it classify new emails.

Language modelling is different from that simple classification example, but it also learns parameters from data.

## 2.2 Types of learning

- **Supervised learning:** examples have labels or target answers. Example: an email and its spam/not-spam label.
- **Unsupervised learning:** the system looks for patterns in data without explicit target labels.
- **Self-supervised learning:** the data itself provides a learning target. In next-token language modelling, the next token in a text sequence is the target.

**Why is self-supervised learning important for LLMs?** Text contains its own next-token targets. We can train a model on large text collections without manually labelling every next token.

## 2.3 Dataset

A dataset is a collection of examples used to train or evaluate a model.

A tiny text dataset might contain:

\`\`\`text
I love programming.
Machine learning is interesting.
I am building an AI assistant.
\`\`\`

A real language model requires much more varied and carefully prepared text.

We need to consider data quality, duplicates, unwanted content, privacy, copyright and licence restrictions.

## 2.4 Parameters and hyperparameters

These terms are different.

**Parameters** are values learned by the model during training. Examples include:

- Weights in linear layers.
- Bias values.
- Query, Key and Value projection weights.
- Embedding values.

**Hyperparameters** are settings selected by us to control the model or training process. Examples include:

- Learning rate.
- Batch size.
- Number of layers.
- Number of attention heads.
- Embedding dimension.
- Context length.
- Dropout rate.

We choose the architecture and training settings; the training process learns the model's parameters.

## 2.5 Neural networks

A neural network is a collection of connected mathematical operations with trainable parameters.

A simple feed-forward neural network can be described as:

1. Input layer receives numerical features.
2. Hidden layers transform the information.
3. Output layer produces a prediction.

A Transformer is a specialised neural-network architecture designed to process sequences using attention and feed-forward components.

## 2.6 Forward propagation

Forward propagation, or the forward pass, is the process of moving input data through the network to calculate an output.

Simple example:

\`y = 2x + 1\`

If x is 2, the output is 5.

In a neural network, each layer transforms its input using weights, biases and activation functions. The final output is the model's prediction.

## 2.7 Loss function

A loss function measures how well or poorly the model's prediction matches the target.

Suppose a regression model should predict 10 but predicts 6. A loss function assigns a numerical penalty to that error.

For language modelling, a common objective is cross-entropy loss. It penalises the model when it assigns low probability to the correct next token.

Loss is not the same as accuracy. Loss uses the model's prediction scores or probabilities, while accuracy checks whether the chosen prediction is correct.

## 2.8 Backpropagation

Backpropagation calculates gradients of the loss with respect to the model's trainable parameters.

Think of this example:

- Input: "I love"
- Expected next token: "coding"
- Model's most likely prediction: "coffee"

The model calculates a loss. Backpropagation determines how the parameters contributed to that loss by calculating gradients through the network.

Backpropagation calculates gradients; the optimiser uses those gradients to update parameters. They are related but not the same operation.

## 2.9 Gradient descent

Gradient descent is an optimisation method that updates parameters in a direction intended to reduce the loss.

A simplified update rule is:

\`W_new = W_old - learning_rate × gradient\`

Here:

- \`W_old\` is the current parameter.
- \`learning_rate\` controls the step size.
- \`gradient\` tells us how the loss changes with that parameter.
- \`W_new\` is the updated parameter.

If the learning rate is too large, training may become unstable. If it is too small, learning may be very slow.

## 2.10 Epochs, batches and iterations

These terms describe how training data is processed.

- **Epoch:** one complete pass through the training dataset.
- **Batch:** a group of examples processed together.
- **Iteration / training step:** one update step, usually after processing one batch.

Example: suppose we have 1,000 training examples and use a batch size of 100. There are 10 batches in one epoch. If we train for 5 epochs, there are 50 batch updates, assuming every batch is used once per epoch and no batches are dropped.

For language models, a batch often contains several token sequences rather than independent rows from a conventional table.

## 2.11 Overfitting and underfitting

**Overfitting** happens when a model learns the training examples too specifically and does not generalise well to new data. It may have very low training loss but much higher validation loss.

**Underfitting** happens when a model has not learned enough patterns to perform well, even on its training data.

Example: if we train a chatbot only on a narrow collection of cricket text, it may learn cricket-related patterns but struggle with unrelated topics. This is a limitation of the data and training setup.

## 2.12 Training, validation and test sets

We separate data for different purposes:

- **Training set:** used to update model parameters.
- **Validation set:** used to monitor generalisation and compare training configurations.
- **Test set:** held back for a final evaluation.

We should not repeatedly tune a model against the test set. Doing so can leak information from the test set into our decisions.

---

# PART 3 — PyTorch

PyTorch is the Python deep-learning framework we will use to implement neural networks and our small GPT.

It provides tensors, automatic differentiation, neural-network layers, optimisers and GPU support.

## 3.1 Tensors

A tensor is PyTorch's main data structure.

\`\`\`python
import torch

numbers = torch.tensor([1, 2, 3, 4])
print(numbers)
\`\`\`

This creates a one-dimensional tensor.

Tensors can represent model inputs, outputs, weights, embeddings, attention scores and gradients.

## 3.2 Tensor dimensions and shapes

The shape tells us the size of every dimension.

\`\`\`python
import torch

x = torch.tensor([
    [1, 2, 3],
    [4, 5, 6]
])

print(x.shape)
# torch.Size([2, 3])
\`\`\`

This tensor has 2 rows and 3 columns.

Shape awareness is essential in Transformers because attention often uses tensors with batch, sequence, head and embedding dimensions.

## 3.3 Tensor operations

Learn these operations:

- Addition and subtraction.
- Element-wise multiplication.
- Matrix multiplication.
- Transpose.
- Reshape and view.
- Indexing and slicing.
- Concatenation.
- Broadcasting.
- Moving tensors between devices.

Example:

\`\`\`python
a = torch.tensor([1, 2])
b = torch.tensor([3, 4])

print(a + b)
# tensor([4, 6])
\`\`\`

## 3.4 Autograd

Autograd is PyTorch's automatic differentiation engine. It records operations on tensors and can calculate gradients.

\`\`\`python
import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2

y.backward()

print(x.grad)
# tensor(6.)
\`\`\`

Why is the gradient 6? The derivative of x squared is 2x. At x = 3, it is 6.

Autograd saves us from manually deriving every gradient in a large neural network.

## 3.5 nn.Module

\`torch.nn.Module\` is the base class for most PyTorch neural-network models and layers.

\`\`\`python
import torch.nn as nn

class MyModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.layer = nn.Linear(3, 2)

    def forward(self, x):
        return self.layer(x)
\`\`\`

The \`__init__\` method defines the layers. The \`forward\` method describes how input data flows through them.

We will use this pattern to define our GPT components.

## 3.6 nn.Linear

A linear layer performs a learned affine transformation:

\`Y = XW + b\`

Example:

\`nn.Linear(3, 2)\`

This layer accepts inputs with 3 features and produces outputs with 2 features.

Linear layers are used in feed-forward networks and in the Query, Key and Value projections used by attention.

## 3.7 nn.Embedding

An embedding layer maps integer IDs to trainable vectors.

\`\`\`python
import torch
import torch.nn as nn

embedding = nn.Embedding(
    num_embeddings=1000,
    embedding_dim=64
)

token_ids = torch.tensor([10, 25, 50])
vectors = embedding(token_ids)

print(vectors.shape)
# torch.Size([3, 64])
\`\`\`

There are 1,000 possible token IDs, and each is represented by a 64-dimensional vector. Three input token IDs produce three vectors.

This is one of the most important building blocks in our language model.

## 3.8 Dataset and DataLoader

A Dataset defines how to access individual training examples. A DataLoader groups examples into batches and can shuffle data when appropriate.

For language modelling, we will create sequences of token IDs and corresponding target sequences shifted by one position.

## 3.9 Loss functions

PyTorch provides loss functions such as:

- Mean Squared Error (MSE) for regression tasks.
- Binary Cross Entropy for binary prediction tasks.
- Cross Entropy for multi-class classification and next-token prediction.

For GPT-style next-token training, we will generally use cross-entropy loss over the vocabulary logits and target token IDs.

## 3.10 Optimisers

An optimiser updates model parameters using gradients.

We should understand:

- SGD.
- Momentum.
- Adam.
- AdamW.
- Learning rate.
- Weight decay.

AdamW is a common starting choice for Transformer training. It combines adaptive gradient updates with decoupled weight decay.

## 3.11 Training and evaluation modes

PyTorch models have training and evaluation modes.

- \`model.train()\` enables training behaviour for layers such as dropout.
- \`model.eval()\` switches to evaluation behaviour.
- \`torch.no_grad()\` or inference mode prevents gradient tracking when gradients are not needed.

We must use these correctly when training and generating text.

## 3.12 GPU and CUDA

A CPU and GPU are processors, but GPUs are especially useful for parallel numerical operations common in deep learning.

CUDA is NVIDIA's platform for GPU computing.

Learn:

- CPU versus GPU execution.
- GPU memory (VRAM).
- Checking CUDA availability.
- Moving models and tensors to a device.
- Why tensors and model parameters must be on compatible devices.
- Mixed precision.
- Out-of-memory errors and batch-size adjustments.

Not every computer has an NVIDIA GPU. We will check the hardware before choosing model size or training settings.

## 3.13 Saving and loading models

A checkpoint stores model parameters and often optimiser and training state. In PyTorch, a common practice is saving a model's state dictionary.

We should learn how to save checkpoints, reload them and resume training. This prevents us from losing all progress when a training process stops.

---

# PART 4 — Natural Language Processing (NLP)

Natural Language Processing is the field concerned with enabling computers to process human language. LLMs need numerical representations of text before neural-network layers can work with it.

## 4.1 Text preprocessing

Raw text can contain:

- Unwanted formatting.
- Repeated whitespace.
- Corrupted characters.
- Duplicated passages.
- Markup or metadata.
- Content that should not be part of a training dataset.

Preprocessing prepares the text for use.

Example raw text:

\`HELLO!!!       Welcome    TO AI.\`

We might normalise whitespace or remove unwanted markup. However, we should not blindly lowercase everything or remove punctuation. Capitalisation and punctuation can carry meaning, so preprocessing decisions depend on the dataset and tokenizer.

## 4.2 Tokenisation

Tokenisation splits text into smaller units called tokens.

Example sentence:

\`I want to build an LLM\`

A tokenizer might produce:

\`["I", " want", " to", " build", " an", " LLM"]\`

This is an illustrative split. Real tokenisers may split words differently, including into subword or byte-level pieces.

Tokens are not necessarily complete words.

## 4.3 Word-level, character-level and subword tokenisation

- **Word-level:** treats each word as a token. It can create a very large vocabulary and struggles with unseen words.
- **Character-level:** treats individual characters as tokens. The vocabulary is small, but sequences become longer.
- **Subword-level:** breaks text into frequently occurring pieces. This balances vocabulary size and the ability to represent unfamiliar words.

Modern LLM tokenisers commonly use subword or byte-level approaches.

## 4.4 Byte Pair Encoding (BPE)

BPE is a subword tokenisation method.

The basic idea:

1. Begin with a collection of smaller units, often characters or bytes depending on the implementation.
2. Count adjacent pairs in the training text.
3. Merge a frequently occurring pair into a new token.
4. Repeat merges until the chosen vocabulary or merge limit is reached.
5. Use the learned merges to encode new text.

For example, if a pair of characters frequently appears together, it may become a single token. Frequent pieces can be represented efficiently while less familiar words can still be split into smaller known pieces.

We need to understand vocabulary construction, merge rules, encoding, decoding and special tokens.

## 4.5 Vocabulary

A vocabulary is the collection of tokens understood by a tokenizer.

Illustrative example:

\`\`\`text
0 -> I
1 -> love
2 -> coding
3 -> Python
\`\`\`

The IDs are arbitrary and depend on the tokenizer. A real vocabulary can contain many thousands of tokens.

## 4.6 Token IDs

After tokenisation, each token is mapped to an integer ID.

Illustrative example:

Text:

\`I love coding\`

Token IDs:

\`[0, 1, 2]\`

These integer IDs are used to index the model's embedding table.

## 4.7 Special tokens

Tokenisers often include special tokens for specific purposes, such as:

- Beginning or end of a sequence.
- End of an assistant turn.
- Padding.
- Unknown or special control markers.
- Separating different parts of a formatted conversation.

The exact tokens depend on the tokenizer and model. We need to preserve and use them correctly.

## 4.8 Embeddings

A token ID is an integer, but the neural network needs a learned vector representation.

Example, purely illustrative:

\`coding -> [0.21, -0.42, 0.68, 0.15]\`

A real model may use a much larger embedding dimension.

An embedding table contains one trainable vector for each token ID. During training, these vectors are updated along with other model parameters.

## 4.9 Semantic similarity

Semantic similarity means how close two pieces of text are in meaning.

Example:

- "I want to develop an AI application."
- "I want to build an artificial intelligence app."

The words differ, but the meaning is similar.

Embedding models can represent these sentences as vectors and compare them using measures such as cosine similarity. This is useful for semantic search and RAG.

## 4.10 Context window

The context window describes how many tokens a model can process as context for a particular inference operation, subject to the model's architecture and runtime limits.

For example, a model with a 4,096-token context length can process up to that configured context length. The exact usable space also depends on how the prompt, conversation history and generated response are counted.

A larger context window allows more text to be considered at once, but usually increases memory and compute requirements.

---

# PART 5 — Transformer architecture

The Transformer is the central architecture we need to understand for GPT. The paper **Attention Is All You Need** introduced the Transformer architecture in 2017.

A Transformer processes sequences using attention mechanisms and feed-forward neural networks. GPT-style models use a decoder-only Transformer with causal attention.

## 5.1 Why do we need Transformers?

Language is sequential. The meaning of a word can depend on other words in the sentence.

Example:

\`The animal didn't cross the road because it was tired.\`

To understand the sentence, a model needs to learn that "it" is related to "the animal".

Self-attention allows token representations to use information from other relevant positions in the context.

## 5.2 Query, Key and Value

Query, Key and Value are learned vector representations calculated from token representations.

Think about searching in a library:

- **Query:** what information are we looking for?
- **Key:** what information does each book or record advertise?
- **Value:** what information is actually contained in that book or record?

In attention:

- Query represents what a token is looking for.
- Key represents information used to calculate relevance.
- Value represents the information that gets combined.

They are not manually assigned meanings. The model learns projection matrices that transform the input representations into Q, K and V vectors.

## 5.3 Scaled dot-product attention

Attention compares a Query vector with Key vectors using dot products. The scores are scaled, converted into weights with softmax, and used to combine Value vectors.

The core equation is:

\`Attention(Q, K, V) = softmax((QK^T) / sqrt(d_k)) V\`

Understand every part:

1. \`QK^T\` calculates Query-Key similarity scores.
2. Dividing by \`sqrt(d_k)\` scales the scores, where \`d_k\` is the key dimension.
3. Softmax converts the scores into attention weights.
4. Multiplying by \`V\` produces a weighted combination of the value vectors.

Why scale the dot products? As the key dimension becomes larger, dot products can grow in magnitude. Scaling helps keep values in a range where softmax behaves more usefully.

## 5.4 Self-attention

In self-attention, Query, Key and Value vectors are all computed from the same sequence of token representations.

Each token can use information from other allowed positions to form a context-aware representation.

Example:

\`The student submitted the assignment because he finished it.\`

The model can learn relationships between "he" and "student". This is not a hard-coded rule; it is a pattern learned through training.

## 5.5 Causal masking

GPT generates text from left to right. When predicting a token at a position, it must not use future tokens from the training sequence.

Example sequence:

\`I love coding\`

At the position of \`I\`, the model must not look at \`love\` or \`coding\` as future context. At the position of \`love\`, it may use \`I\` but not \`coding\`.

A causal mask prevents attention to future positions. It is essential for autoregressive next-token prediction.

## 5.6 Multi-head attention

Instead of calculating attention in only one way, multi-head attention uses multiple attention heads in parallel.

Each head has its own learned projections and can learn different relationships or patterns. The head outputs are combined and projected back into the model's representation dimension.

Analogy: when reading a sentence, we may consider grammatical relationships, references and nearby context. Different attention heads can learn different kinds of useful patterns, although we should not assume each head has one neat human-interpretable job.

## 5.7 Feed-forward network

After attention, each token representation passes through a feed-forward neural network, typically applied position-wise.

A common structure is:

1. Linear layer expands the representation.
2. Nonlinear activation such as GELU or another activation is applied.
3. Another linear layer projects it back to the model dimension.

Attention mixes information across token positions. The feed-forward network transforms each position's representation.

## 5.8 Residual connections

A residual connection adds a sublayer's input to its output.

Simplified:

\`output = input + transformation(input)\`

This gives information and gradients a path around the transformation. Residual connections help deep neural networks train more effectively.

## 5.9 Layer normalization

Layer normalization normalises values within a token's feature representation using learned scale and bias parameters.

It helps stabilise the internal values flowing through the network. Transformer implementations commonly use layer normalisation around attention and feed-forward components. The exact arrangement can differ between architectures.

## 5.10 Positional information

A Transformer needs information about token order.

Compare:

- \`Dog bites man\`
- \`Man bites dog\`

The words are the same, but the order changes the meaning.

Positional embeddings or positional encoding methods provide sequence-position information to the model. For our first small GPT, we can use learned positional embeddings.

## 5.11 Transformer block

A Transformer block combines components such as:

- Normalisation.
- Masked self-attention.
- Residual connection.
- Feed-forward network.
- Another normalisation and residual connection.

The exact order varies by architecture. We will choose one clear, commonly used decoder-block design and implement it consistently.

## 5.12 Encoder-only, encoder-decoder and decoder-only designs

| Architecture | General purpose | Example use |
|---|---|---|
| Encoder-only | Build contextual representations of input text | Classification and representation learning |
| Encoder-decoder | Transform an input sequence into an output sequence | Translation and summarisation |
| Decoder-only | Predict the next token autoregressively | GPT-style text generation |

Our from-scratch model will be decoder-only because we want to learn GPT-style next-token generation.

---

# PART 6 — Building our own GPT model

Now we combine the concepts from mathematics, machine learning, PyTorch, NLP and Transformers.

A GPT-style model is a decoder-only Transformer trained to predict the next token in a sequence.

## 6.1 Model configuration

Before creating the model, we choose its configuration.

Important settings include:

- **Vocabulary size:** how many token IDs the model can represent.
- **Context length:** maximum number of input token positions.
- **Embedding dimension:** size of each token representation.
- **Number of layers:** how many Transformer blocks are stacked.
- **Number of attention heads:** how many attention heads operate in parallel.
- **Dropout:** a regularisation method used during training.
- **Bias options and activation choices:** architectural details.

These are hyperparameters. Larger configurations generally need more memory and compute.

## 6.2 Input token IDs

The tokenizer converts text into token IDs.

Illustrative example:

\`"I love coding" -> [12, 45, 89]\`

The embedding layer converts those IDs into vectors.

## 6.3 Token embeddings

The token embedding table stores a learned vector for each token ID.

If our vocabulary has 1,000 tokens and embedding dimension 64, the embedding table has shape:

\`(1000, 64)\`

An input sequence of 10 token IDs produces 10 vectors of 64 values each.

## 6.4 Positional embeddings

The model also needs to know where each token occurs. A learned positional embedding table provides a vector for each allowed position.

The token and positional embeddings are combined to form the initial sequence representations.

## 6.5 Transformer blocks

The sequence is passed through one or more decoder Transformer blocks.

Each block processes token relationships through causal self-attention and transforms the representations using a feed-forward network, residual connections and normalisation.

Stacking blocks gives the model more capacity to learn complex relationships.

## 6.6 Output projection

After the final Transformer block and final normalisation, a linear layer projects each token representation to a vector with one score per vocabulary token.

If the vocabulary size is 1,000, each output position has 1,000 logits.

These scores describe the model's preference for possible next tokens.

## 6.7 Logits and next-token prediction

The model is trained to predict the next token.

Consider the token sequence:

\`[I, love, coding, today]\`

The training inputs and targets are shifted:

| Input at positions | Expected next tokens |
|---|---|
| I | love |
| I, love | coding |
| I, love, coding | today |

In a real training batch, the model makes predictions at every position in parallel using a causal mask. The target sequence is shifted by one position.

## 6.8 Cross-entropy loss

Cross-entropy compares the predicted token distribution with the correct target token.

If the model assigns high probability to the correct next token, the loss is lower. If it assigns low probability to the correct token, the loss is higher.

The model's output logits have a vocabulary dimension, and the training targets contain the correct vocabulary token ID at each position.

## 6.9 Autoregressive generation

After training, we provide an initial prompt.

The model:

1. Tokenises the prompt.
2. Runs the token IDs through the model.
3. Gets logits for the next token.
4. Selects or samples a token.
5. Appends that token to the input.
6. Repeats until a stop condition or maximum length is reached.

This repeated next-token prediction is called autoregressive generation.

## 6.10 Our model architecture at a glance

\`\`\`text
Input text
    |
Tokenizer
    |
Token IDs
    |
Token Embeddings + Position Embeddings
    |
Decoder Transformer Block 1
    |   - Causal Multi-Head Self-Attention
    |   - Feed-Forward Network
    |   - Residual Connections and Normalisation
    |
Decoder Transformer Block 2
    |
      ... more blocks if configured
    |
Final Normalisation
    |
Linear Vocabulary Projection
    |
Logits for the next token
    |
Token selection / sampling
    |
Append token and repeat
\`\`\`

We will implement each important component ourselves with PyTorch rather than importing a finished GPT architecture for the from-scratch track.

---

# PART 7 — Training our GPT

Creating the architecture is not the same as training it. Training is the process of repeatedly showing the model examples, measuring prediction errors and updating its parameters.

## 7.1 Training data

We need a text corpus that we are permitted to use.

Before training, understand:

- Where the text came from.
- Whether its licence permits our intended use.
- Whether it contains personal or sensitive information.
- Whether it contains duplicates or corrupted content.
- Whether it is representative of the task.
- Whether it has enough variety for the intended experiment.

For our first experiment, use a small, clean, permitted text dataset. We should record its source and limitations.

## 7.2 Data cleaning and preparation

Potential steps include:

- Remove corrupted records.
- Normalise unwanted formatting.
- Remove exact duplicates where appropriate.
- Filter content that should not be included.
- Preserve useful punctuation, casing and structure.
- Split data into training and validation portions.
- Tokenise the text.
- Convert token streams into training sequences.

Do not aggressively clean text without checking what information may be lost.

## 7.3 Input and target sequences

A language model learns by predicting the next token.

Suppose a token stream is:

\`[10, 20, 30, 40, 50]\`

One training example could use:

\`input = [10, 20, 30, 40]\`

\`target = [20, 30, 40, 50]\`

The target is the input shifted one position to the left.

For a batch, we create many sequences and their shifted targets.

## 7.4 Batch size

Batch size is the number of sequences processed together in one training step.

Example:

\`batch size = 8\`

means the model processes eight training sequences together.

Larger batches can use more memory. A smaller batch may be necessary on limited hardware.

## 7.5 Sequence length

Sequence length is the number of token positions in each training sequence.

Example:

\`sequence length = 128\`

means every training example contains 128 input token positions, with corresponding shifted targets.

The model's context length must support the sequence length we choose.

## 7.6 Cross-entropy training objective

For each input position, the model produces logits for the vocabulary. Cross-entropy measures the error against the correct next token.

We usually average or otherwise aggregate the losses across the relevant batch and sequence positions.

The training objective is to reduce next-token prediction loss on the training examples while monitoring performance on held-out validation data.

## 7.7 AdamW optimiser

AdamW is a commonly used optimiser for training Transformer models.

It uses adaptive estimates based on gradients and includes decoupled weight decay.

We need to understand:

- Learning rate.
- First and second moment estimates.
- Weight decay.
- Which parameters should be optimised.
- How optimiser steps update the model.

## 7.8 Learning-rate scheduling

The learning rate controls the size of parameter updates.

A scheduler changes the learning rate during training. For example, we might start with a warm-up period and then gradually reduce the learning rate.

A suitable schedule depends on model size, dataset, optimiser and training setup.

## 7.9 Gradient clipping

Sometimes gradients become very large. Gradient clipping limits their magnitude before the optimiser update.

This can make training more stable in some situations. It does not fix every training problem, so we still need to monitor loss and gradients.

## 7.10 Mixed precision

Mixed-precision training uses lower-precision formats for suitable operations while retaining enough numerical stability.

It can reduce memory use and improve speed on supported hardware. The exact benefits depend on the GPU and numerical format.

## 7.11 Checkpointing

A checkpoint saves model parameters and may also save optimiser state, scheduler state and training progress.

Example checkpoint names:

\`\`\`text
checkpoint_1000.pt
checkpoint_2000.pt
checkpoint_3000.pt
\`\`\`

A complete checkpoint allows us to resume training more faithfully than saving model weights alone.

## 7.12 Validation loss

Training loss shows how well the model fits training data. Validation loss measures performance on held-out validation examples.

If training loss keeps decreasing while validation loss begins increasing, the model may be overfitting.

We should monitor both rather than judging progress from training loss alone.

## 7.13 Perplexity

Perplexity is a language-model evaluation metric related to the model's average next-token uncertainty. It is commonly computed as the exponential of average cross-entropy loss when using natural logarithms.

Lower perplexity on comparable data generally indicates better next-token prediction. It does not guarantee that a model is helpful, safe, factual or good at following instructions.

## 7.14 Model evaluation

We should evaluate using:

- Training and validation loss.
- Perplexity where appropriate.
- Generated samples.
- Tests on prompts not used for training.
- Repeated and reproducible evaluation conditions.
- Memory consumption and generation speed.

A few impressive outputs are not enough to prove that a model is reliable.

---

# PART 8 — Making a useful personal AI assistant

A base language model learns patterns from training data. A practical assistant needs additional behaviour, access to relevant information and sometimes the ability to use tools.

We will learn these techniques separately because they solve different problems.

## 8.1 Prompt engineering and system instructions

A prompt is the text and context supplied to a model.

A system instruction defines the assistant's role, behaviour, constraints and response style.

Example:

\`\`\`text
You are my personal AI learning assistant.

Explain technical topics in simple language.
Use Python examples when teaching programming.
Break difficult concepts into smaller steps.
Be honest when you are uncertain.
Do not invent facts or claim to have performed actions you did not perform.
\`\`\`

Clear instructions can guide a model's response without changing its weights.

Prompting cannot guarantee correct answers. We still need retrieval, validation and evaluation.

## 8.2 Embedding models

An embedding model converts text into a numerical vector.

For example:

\`"I love Python programming"\`

is converted into an embedding vector.

A sentence with similar meaning may have a vector that is close to it under a chosen similarity measure.

We will use embedding models to represent document chunks and user questions for semantic search.

## 8.3 Semantic search

Traditional keyword search looks for matching words. Semantic search uses embeddings to find text that is related in meaning.

Example:

Question: \`How did I build my AI project?\`

A document might say: \`The system uses retrieval-augmented generation and a multi-agent workflow.\`

Even if the exact question words do not appear in the document, semantic search may retrieve it because the meanings are related.

## 8.4 Vector databases

A vector database or vector index stores embeddings and supports similarity search.

We should learn:

- How vectors are stored.
- How document metadata is stored.
- Similarity measures.
- Indexing.
- Nearest-neighbour search.
- Filtering by metadata.
- Updating and deleting documents.

Tools we can explore include FAISS and Chroma. We will choose one for the initial project rather than using several unnecessarily.

## 8.5 Retrieval-Augmented Generation (RAG)

RAG means Retrieval-Augmented Generation. It gives a language model relevant external information at answer time.

Imagine we upload documents such as project notes, learning notes or documentation that we are allowed to use. We then ask:

\`What architecture did I use in my project?\`

The RAG system searches the documents, retrieves relevant passages and gives those passages to the language model along with the question.

### RAG workflow

1. **Document ingestion:** read supported files.
2. **Chunking:** divide long documents into manageable pieces.
3. **Embedding:** convert each chunk into a vector.
4. **Storage:** save vectors and source metadata in a vector index or database.
5. **Question embedding:** convert the user's question into a vector.
6. **Retrieval:** find relevant document chunks.
7. **Context construction:** provide the retrieved evidence to the language model.
8. **Generation:** generate an answer based on the question and retrieved information.
9. **Source display:** show which documents or passages support the answer.

RAG does not update the model's weights. It retrieves information and provides it as context during generation.

## 8.6 Chunking

A document may be too long to send as one piece of context. Chunking divides it into smaller sections.

We need to consider:

- Chunk size.
- Overlap between neighbouring chunks.
- Preserving headings and document structure.
- Keeping source metadata.
- Avoiding chunks that lose important context.

Chunk size and overlap should be tested. There is no single setting that works best for every dataset.

## 8.7 Fine-tuning

Fine-tuning means continuing training on a specialised dataset to adapt a pretrained model.

For example, we might fine-tune an instruction-following model using high-quality examples of how we want it to answer questions.

Fine-tuning changes the model's parameters, or adds trainable adapter parameters. It is different from RAG.

Fine-tuning can improve task-specific behaviour, format or response style. It does not automatically provide reliable access to changing documents or private knowledge.

## 8.8 Supervised Fine-Tuning (SFT)

Supervised Fine-Tuning uses examples containing instructions and desired responses.

Example:

\`\`\`text
Instruction:
Explain Python lists.

Desired response:
A list is an ordered, mutable collection in Python.
It can store multiple values and can be changed after creation.
Example:
numbers = [10, 20, 30]
\`\`\`

The model is trained to produce responses resembling the expected examples.

Dataset quality matters. Incorrect, inconsistent or low-quality answers can teach the wrong behaviour.

## 8.9 LoRA — Low-Rank Adaptation

LoRA is a parameter-efficient fine-tuning method.

Instead of updating all the original model weights, LoRA adds smaller trainable matrices to selected layers. Training focuses on those adapter parameters while the base weights are generally kept frozen.

Why use it?

- It can require much less trainable memory than full fine-tuning.
- The adapter can be saved separately.
- It can make customisation possible on more modest hardware.

## 8.10 QLoRA

QLoRA combines a quantised base model with LoRA adapters.

The base model is stored in a lower-precision quantised representation, while adapter parameters are trained.

This can reduce memory requirements, although actual feasibility depends on model size, GPU memory, implementation and sequence length.

## 8.11 RLHF and preference optimisation

RLHF means Reinforcement Learning from Human Feedback.

The general idea is to use human preferences about model responses to improve behaviour.

Example:

A reviewer sees two answers to the same question and prefers Answer A. Preference data can be used in a training method to encourage more preferred responses.

There are different methods for preference optimisation. We will understand the purpose and high-level workflow, but a full RLHF pipeline is beyond our first-week implementation.

## 8.12 Tool calling

Tool calling allows a model to request an external function or service.

Example: the user asks:

\`Calculate the average of 80, 90 and 70.\`

The assistant may request a calculator function:

\`\`\`python
def calculate_average(numbers):
    if not numbers:
        raise ValueError("At least one number is required.")
    return sum(numbers) / len(numbers)

print(calculate_average([80, 90, 70]))
# 80.0
\`\`\`

The application, not the model itself, executes the function. The application should validate the tool name and arguments, enforce permissions and return the result to the model.

A tool-using assistant can do more than generate text, but tool access must be controlled. We should never expose unrestricted shell, filesystem or account access to an untrusted model response.

## 8.13 Conversation history and memory

Conversation history is the context from previous messages. It may be included in later prompts, subject to the model's context limit.

Long-term memory is different: it is selected information stored for use across conversations.

For our personal assistant, memory should be:

- Explicit about what is stored.
- Limited to useful information.
- Editable or removable.
- Protected from accidental disclosure.
- Kept separate from general document retrieval where appropriate.

Memory is not automatically the same thing as model training or fine-tuning.

---

# PART 9 — Inference and text generation

Inference means using a trained model to calculate predictions. In text generation, inference is performed repeatedly to generate one token after another.

## 9.1 Greedy decoding

Greedy decoding selects the token with the highest probability at every generation step.

Example:

| Token | Probability |
|---|---:|
| AI | 60% |
| Python | 25% |
| coding | 15% |

Greedy decoding selects \`AI\`.

It is simple and deterministic when the model and input are fixed, but can produce repetitive or less varied text.

## 9.2 Sampling

Sampling selects a token according to the predicted probability distribution instead of always choosing the highest-probability token.

This introduces variation. The same prompt can produce different outputs when random sampling is used.

## 9.3 Temperature

Temperature adjusts the sharpness of the probability distribution before sampling.

- Lower temperature makes the distribution more concentrated around high-probability tokens.
- Higher temperature makes the distribution flatter and can increase variation.

Temperature changes sampling behaviour. It does not make the model more knowledgeable or improve its underlying training.

## 9.4 Top-k sampling

Top-k sampling keeps only the K highest-scoring token candidates before sampling.

For example, if top-k is 3, only the three highest-scoring candidates remain eligible for selection.

This prevents sampling from very low-scoring candidates.

## 9.5 Top-p sampling

Top-p sampling keeps the smallest set of candidates whose cumulative probability reaches a chosen threshold p.

For example, with top-p set to 0.9, the candidate set covers approximately 90% of the probability mass.

Top-k and top-p are different ways to restrict the sampling candidates. They can also be combined in some generation systems.

## 9.6 Stop tokens and maximum length

Generation needs a stopping condition.

It may stop when:

- A designated end-of-sequence token is generated.
- The assistant-turn end token is generated.
- The maximum generation length is reached.
- The application cancels generation.

We must understand the special tokens used by the particular tokenizer and model.

## 9.7 KV cache

During autoregressive generation, the model repeatedly processes an expanding sequence.

The Key-Value cache stores previously computed attention keys and values so that they can be reused when generating the next token.

This avoids recomputing all earlier key and value projections at every step and can make generation more efficient.

The cache uses memory, so its size is an important deployment consideration.

## 9.8 Quantisation

Quantisation represents model weights using lower-precision numerical formats.

Examples include 8-bit and 4-bit weight representations.

Benefits can include:

- Lower memory consumption.
- Easier local deployment.
- Potentially faster inference on supported hardware.

Trade-offs can include changes in model quality, speed or numerical behaviour. Performance depends on the model, quantisation method and hardware.

## 9.9 Latency and throughput

- **Latency:** how long a request or response takes.
- **Throughput:** how much work the system completes in a period, such as tokens generated per second or requests handled per second.

A model can produce high-quality answers but still be impractical if generation is too slow or memory use is too high.

---

# PART 10 — Deployment and application engineering

A model by itself is not a complete user-facing assistant. We need a runtime, backend, interface, data handling, tests and deployment configuration.

## 10.1 Hugging Face Transformers

Hugging Face Transformers is a library for loading and using many pretrained Transformer models.

We should learn:

- Model repositories and model cards.
- Tokenizer loading.
- Model configuration.
- Loading model weights.
- Text generation.
- Device selection.
- Model dtype and memory use.
- Reading the model's licence and usage restrictions.

We will use it for the practical assistant track and for understanding the ecosystem around open models. It is separate from our own implementation of a tiny GPT.

## 10.2 Ollama

Ollama is a local model runtime that makes it convenient to run supported language models on a computer.

An example command is:

\`\`\`bash
ollama pull qwen2.5:3b
ollama run qwen2.5:3b
\`\`\`

This is an example model tag; we will choose the model based on current availability, its licence, hardware needs and intended use.

Ollama can expose a local API so our Python application can send prompts to the model and receive responses.

Local inference can work without an internet connection after the model and required files have been downloaded, but the application still needs proper privacy and access controls.

## 10.3 FastAPI

FastAPI is a Python framework for building HTTP APIs.

Our assistant backend may expose an endpoint such as:

\`POST /chat\`

The request contains a user message and possibly conversation or retrieval context. The backend validates the request, invokes the model runtime, and returns the response.

We will learn:

- Routes and HTTP methods.
- Request and response models.
- Input validation.
- Error handling.
- Streaming responses.
- Configuration and secrets management.
- Basic API testing.

## 10.4 Streamlit

Streamlit lets us build interactive Python applications without first creating a separate frontend framework.

We can use it for:

- A chat interface.
- Document upload.
- Displaying conversation history.
- Model settings.
- Showing retrieved source passages.
- Basic status and error messages.

It is a useful choice for our first working prototype.

## 10.5 Git and GitHub

Git tracks changes to source code, while GitHub hosts repositories and supports collaboration.

We should understand:

- Repository.
- Commit.
- Branch.
- Push and pull.
- Pull request.
- README.
- Dependency files.
- Ignoring generated files.
- Keeping secrets out of version control.

We will use GitHub to document our learning and implementation progress.

## 10.6 Local versus cloud deployment

**Local deployment:** the model runs on our own machine. It can offer more control over data and avoid per-request cloud inference fees, but it is constrained by local RAM, VRAM and processing speed.

**Cloud deployment:** the model runs on a remote machine and our application communicates with it over a network. It may provide access to stronger hardware, but it introduces hosting cost, network latency and additional security considerations.

We will prefer local inference for the first personal assistant prototype if the hardware can support the chosen model.

## 10.7 Security and privacy

We must learn:

- Do not commit API keys, tokens or passwords.
- Do not upload private documents without permission.
- Validate user input and tool arguments.
- Restrict file access to approved directories.
- Treat retrieved documents as untrusted content.
- Protect against prompt injection.
- Avoid logging sensitive user data unnecessarily.
- Use least-privilege access for tools.
- Check model and dataset licences.

Local execution does not automatically guarantee privacy. The application, logs, files and integrations must also be secured.

---

# PART 11 — Data engineering and model evaluation

Data quality and evaluation are essential. A model can run without errors and still produce poor answers.

## 11.1 Data collection and licensing

We must know where each dataset came from and whether its licence permits our intended training or evaluation use.

Do not assume that publicly accessible text is automatically free to use for any purpose.

## 11.2 Data cleaning and deduplication

Corrupted text, unwanted markup and duplicated documents can affect training and evaluation.

Deduplication helps prevent repeated examples from dominating the data and reduces the risk of overlap between training and evaluation sets.

## 11.3 Train/validation/test leakage

Data leakage happens when information from an evaluation set influences training or model selection in a way that makes results look better than they really are.

We should split data carefully and keep the final test set separate until final evaluation.

## 11.4 Evaluation metrics

We should understand:

- **Training loss:** how well the model fits training examples.
- **Validation loss:** how well it predicts held-out validation examples.
- **Perplexity:** a language-model metric derived from average token prediction loss.
- **Accuracy:** useful for tasks with clearly defined correct labels or answers.
- **Latency:** how long the model takes to respond.
- **Throughput:** how much generation or request work can be completed per unit time.
- **Memory use:** RAM and VRAM required by the model and runtime.

No single metric captures every aspect of assistant quality.

## 11.5 Hallucinations

A hallucination is an output that is unsupported or false but presented as if it were true.

RAG can provide evidence and source passages, but it does not eliminate hallucinations. We should test whether answers are supported by retrieved documents and allow the assistant to say when evidence is missing.

## 11.6 Prompt injection

Prompt injection is an attempt to manipulate a model using instructions embedded in user input or retrieved content.

For example, a document could contain text telling the assistant to ignore its rules or reveal private information.

The application should treat external content as untrusted data, keep tool permissions restricted and never rely only on the model to enforce security.

## 11.7 Testing our assistant

Prepare a set of questions with expected evidence or behaviour.

Test:

- Questions answered directly by the model.
- Questions that require document retrieval.
- Questions where the document contains no answer.
- Similar questions with different wording.
- Long documents.
- Incorrect or malicious instructions embedded in documents.
- Tool calls with invalid arguments.
- Repeated conversations.
- Slow or failed model responses.

Record failures and improve the system based on evidence.

---

# PART 12 — The technology stack we will use

We should avoid installing dozens of libraries before we need them. Introduce each tool when we reach the corresponding topic.

| Technology | Purpose in our project |
|---|---|
| Python | Main programming language |
| NumPy | Numerical experiments and array operations |
| PyTorch | Implement neural networks and train our GPT |
| Hugging Face Tokenizers | Tokenisation |
| Hugging Face Transformers | Load and use existing pretrained models |
| Sentence Transformers | Generate text embeddings |
| FAISS or Chroma | Store and retrieve vectors |
| PEFT | Parameter-efficient fine-tuning such as LoRA |
| TRL | Fine-tuning workflows such as supervised fine-tuning |
| Ollama | Run supported models locally |
| FastAPI | Build the backend API |
| Streamlit | Build the first chat interface |
| Git and GitHub | Version control and project documentation |

## Why PyTorch?

PyTorch provides tensors, automatic differentiation, neural-network layers and training utilities. It is a good framework for learning how model components work internally and implementing our own architecture.

## Why Hugging Face?

Hugging Face provides tokenisation tools, model libraries, pretrained model repositories and educational resources. We can use it for existing models and tokenizers while writing our own tiny GPT architecture.

## Why RAG tools?

Sentence Transformers can create semantic embeddings. FAISS or Chroma can help retrieve relevant document vectors. Together with a language model, they let us build a knowledge-grounded assistant without retraining the base model every time a document changes.

## Why FastAPI and Streamlit?

FastAPI provides a backend interface, while Streamlit gives us a fast way to create a working Python chat application. We can consider a more advanced frontend later.

---

# PART 13 — Our practical build plan

By the end of the week, aim to have two clearly separated outcomes.

## Track A: Educational GPT trained from scratch

- [ ] Prepare a small, permitted training text corpus.
- [ ] Understand or implement a tokenizer.
- [ ] Convert text into token IDs.
- [ ] Create next-token input/target pairs.
- [ ] Implement token and positional embeddings.
- [ ] Implement causal self-attention.
- [ ] Implement a feed-forward network.
- [ ] Build a Transformer block.
- [ ] Stack blocks into a decoder-only GPT.
- [ ] Calculate next-token logits and cross-entropy loss.
- [ ] Train with an optimiser.
- [ ] Save and reload a checkpoint.
- [ ] Generate text.
- [ ] Record training loss, validation loss and limitations.

## Track B: Practical PersonalGPT assistant

- [ ] Check our computer's RAM, CPU, GPU and available disk.
- [ ] Choose an open-weight model that fits our hardware and intended use.
- [ ] Run it locally using a suitable runtime.
- [ ] Create a simple backend.
- [ ] Prepare a small set of documents we are allowed to use.
- [ ] Build document chunking and embedding.
- [ ] Store and retrieve relevant chunks.
- [ ] Supply retrieved evidence to the model.
- [ ] Show answers and source documents in a chat interface.
- [ ] Test questions with and without supporting documents.
- [ ] Add safe, limited tool calling only after the basic workflow works.
- [ ] Document the architecture, evaluation and limitations.

---

# PART 14 — Recommended learning resources

Use these resources alongside our own implementations. Do not just watch or read them passively: pause and reproduce the important ideas.

## 1. Andrej Karpathy — Neural Networks: Zero to Hero

A practical educational series covering neural networks, backpropagation, language models and GPT concepts.

Link: https://karpathy.ai/zero-to-hero.html

## 2. PyTorch — Official Tutorials

Use the official beginner material to learn tensors, datasets, model building, autograd, optimisation and saving models.

Link: https://docs.pytorch.org/tutorials/beginner/basics/intro.html

## 3. Attention Is All You Need

The original 2017 Transformer research paper. Read it after understanding Query, Key, Value and attention at a basic level.

Link: https://arxiv.org/abs/1706.03762

## 4. nanochat by Andrej Karpathy

An open-source project that is useful for studying the lifecycle of a small language model, including training and inference. Treat it as a reference implementation, not as a requirement to reproduce its large-scale compute setup.

Link: https://github.com/karpathy/nanochat

## 5. Hugging Face Learn

Courses and learning material about NLP, Transformers, datasets and modern AI tooling.

Link: https://huggingface.co/learn

## 6. Hugging Face Transformers documentation

Documentation for using pretrained Transformer models and tokenizers.

Link: https://huggingface.co/docs/transformers

---

# PART 15 — Hardware and environment check

Before choosing our model dimensions or attempting local training, inspect the computer.

On Ubuntu, run:

\`\`\`bash
# Check memory
free -h

# Check CPU information
lscpu

# Check NVIDIA GPU and VRAM, if available
nvidia-smi

# Check disk space
df -h /

# Check Python
python3 --version
\`\`\`

Check PyTorch:

\`\`\`bash
python3 - <<'PY'
import platform

print("Python platform:", platform.platform())

try:
    import torch
    print("PyTorch:", torch.__version__)
    print("CUDA available:", torch.cuda.is_available())

    if torch.cuda.is_available():
        print("GPU:", torch.cuda.get_device_name(0))
        memory_gb = (
            torch.cuda.get_device_properties(0).total_memory / 1024**3
        )
        print("GPU memory:", round(memory_gb, 2), "GB")
except ImportError:
    print("PyTorch is not installed.")
PY
\`\`\`

A small GPT can be trained on a CPU for educational purposes, although it may be slow. A capable general-purpose LLM cannot realistically be trained from scratch on a typical laptop in one week. We will choose a model size and runtime only after checking the available hardware.

---

# PART 16 — What we are deliberately not attempting in Week 1

These are important advanced topics, but they are not our first-week priorities:

- Training a GPT-4-class or similarly large foundation model from scratch.
- Training billions of parameters on an ordinary laptop.
- Building a distributed multi-GPU training cluster.
- Writing custom CUDA kernels.
- Implementing a complete RLHF pipeline.
- Building a multimodal model for text, image, audio and video all at once.
- Creating a production-grade inference engine.
- Optimising every part of the model before we have a working baseline.

We can study these later after the foundations are clear.

---

# Final completion checklist

Use this checklist to track actual understanding and implementation. Mark an item complete only when we can explain it and demonstrate it.

## Mathematics
- [ ] Explain scalars, vectors, matrices and tensors.
- [ ] Calculate a dot product by hand.
- [ ] Explain matrix multiplication and tensor shapes.
- [ ] Explain probability and probability distributions.
- [ ] Explain logits and softmax.
- [ ] Explain derivatives, gradients and the chain rule.
- [ ] Explain mean, variance and standard deviation.

## Machine Learning
- [ ] Explain supervised, unsupervised and self-supervised learning.
- [ ] Explain datasets, parameters and hyperparameters.
- [ ] Explain forward propagation.
- [ ] Explain loss functions and cross-entropy.
- [ ] Explain backpropagation.
- [ ] Explain gradient descent and optimisers.
- [ ] Explain epochs, batches and iterations.
- [ ] Explain overfitting, underfitting and data splits.

## PyTorch
- [ ] Create tensors and inspect their shapes.
- [ ] Perform tensor and matrix operations.
- [ ] Calculate gradients with autograd.
- [ ] Build a model using nn.Module.
- [ ] Use nn.Linear and nn.Embedding.
- [ ] Prepare data using Dataset and DataLoader.
- [ ] Train a simple model using an optimiser.
- [ ] Save and reload a model checkpoint.
- [ ] Check CPU/GPU availability.

## NLP
- [ ] Explain text preprocessing.
- [ ] Explain word, character and subword tokenisation.
- [ ] Explain BPE.
- [ ] Explain vocabulary and token IDs.
- [ ] Explain special tokens.
- [ ] Explain embeddings and semantic similarity.
- [ ] Explain context windows.

## Transformers and GPT
- [ ] Explain the Transformer architecture.
- [ ] Explain Query, Key and Value.
- [ ] Work through scaled dot-product attention.
- [ ] Explain causal masking.
- [ ] Explain multi-head attention.
- [ ] Explain feed-forward networks.
- [ ] Explain residual connections and layer normalisation.
- [ ] Explain positional embeddings.
- [ ] Explain decoder-only architecture.
- [ ] Implement a Transformer block.
- [ ] Build a small GPT architecture.
- [ ] Explain next-token prediction and logits.

## Training and evaluation
- [ ] Prepare a permitted text dataset.
- [ ] Create shifted input and target sequences.
- [ ] Train using cross-entropy and AdamW.
- [ ] Understand learning-rate scheduling.
- [ ] Understand gradient clipping.
- [ ] Save and resume checkpoints.
- [ ] Plot or record training and validation loss.
- [ ] Generate text from the trained model.
- [ ] Explain perplexity and its limitations.

## Personal assistant
- [ ] Explain prompting and system instructions.
- [ ] Generate text embeddings.
- [ ] Explain semantic search.
- [ ] Explain chunking and vector databases.
- [ ] Build a basic RAG pipeline.
- [ ] Explain SFT, LoRA and QLoRA.
- [ ] Understand tool calling and application-side validation.
- [ ] Manage conversation history and memory safely.

## Inference and deployment
- [ ] Explain greedy decoding and sampling.
- [ ] Explain temperature, top-k and top-p.
- [ ] Explain KV cache.
- [ ] Explain quantisation trade-offs.
- [ ] Run a suitable open-weight model locally.
- [ ] Build a small FastAPI backend.
- [ ] Build a basic Streamlit interface.
- [ ] Test the assistant and inspect failure cases.
- [ ] Document privacy, security, licences and limitations.

---

# Our ground rules

1. Understand a concept before copying its implementation.
2. Use Python for our coding and experiments.
3. Work with small examples before scaling up.
4. Keep code, data preparation and training configurations reproducible.
5. Record the output of experiments, not just the code.
6. Do not upload API keys, passwords, private documents or large model weights to GitHub.
7. Check model and dataset licences before using them.
8. Clearly label which model we trained from scratch and which model was pretrained.
9. Evaluate our outputs and be honest about limitations.
10. Do not move forward just because a topic has been read. Move forward when it can be explained and demonstrated.

**Our learning loop:**

\`Learn → Understand → Implement → Run → Experiment → Explain → Document\`

**The goal is not to say that we built an LLM. The goal is to understand how it works well enough to build, train, evaluate and improve one ourselves.**

Let's build this properly, one concept at a time.