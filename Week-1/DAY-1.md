# Day 1 — Mathematics, Machine Learning and PyTorch

## Today's mission

Understand the mathematical and machine-learning foundations that make neural-network training possible, then implement a tiny training loop in PyTorch.

## 1. Mathematics

### Scalars, vectors, matrices and tensors
A scalar is one number, a vector is a one-dimensional collection, a matrix is a two-dimensional table, and a tensor generalises these to multiple dimensions. Neural networks use tensors to represent batches of data, activations and weights.

Example:
```python
import torch

scalar = torch.tensor(5.0)
vector = torch.tensor([1.0, 2.0, 3.0])
matrix = torch.tensor([[1.0, 2.0], [3.0, 4.0]])

print(scalar.shape)  # torch.Size([])
print(vector.shape)  # torch.Size([3])
print(matrix.shape)  # torch.Size([2, 2])
```

### Dot product
Multiply corresponding elements and add the results. For `[2, 3]` and `[4, 5]`, the result is `2*4 + 3*5 = 23`. Dot products are used to compare query and key vectors in attention.

### Matrix multiplication
Matrix multiplication combines rows and columns. Neural-network layers commonly compute `Y = XW + b`. Learn the shape rules: an `(m × n)` matrix can multiply an `(n × p)` matrix, producing `(m × p)`.

### Probability and softmax
A probability is between 0 and 1. A probability distribution over possible next tokens sums to 1. Softmax converts logits (raw scores) into a distribution:
```python
import torch
logits = torch.tensor([2.0, 1.0, 0.0])
print(torch.softmax(logits, dim=-1))
```

### Derivatives and gradients
A derivative measures how an output changes as an input changes. For `y=x²`, the derivative is `2x`. A gradient collects derivatives for many parameters. Training uses gradients to determine how weights should change to reduce loss.

### Statistics
Learn mean, variance and standard deviation. These help describe data and understand activation or loss distributions.

## 2. Machine-learning fundamentals

- **Dataset:** examples used to teach or evaluate a model.
- **Parameter:** a value learned by the model, such as a weight.
- **Hyperparameter:** a chosen setting, such as learning rate or batch size.
- **Forward pass:** calculate a prediction from the input.
- **Loss:** quantify prediction error.
- **Backpropagation:** compute gradients of loss with respect to parameters.
- **Optimizer:** update parameters using gradients.
- **Epoch:** one pass through the training dataset.
- **Batch:** examples processed together.
- **Overfitting:** good training performance but poor performance on unseen examples.

The standard training cycle is: forward pass → calculate loss → clear old gradients → backpropagate → optimizer update.

## 3. PyTorch essentials

Learn tensor creation, shapes, arithmetic, matrix multiplication, autograd, `nn.Module`, `nn.Linear`, loss functions, optimizers and DataLoader.

### Exercise A — Tensor shapes
Create a tensor with 2 rows and 3 columns. Print its shape. Multiply it by a compatible matrix and print the output shape.

### Exercise B — Autograd
```python
import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x + 1
y.backward()

print("y:", y.item())
print("dy/dx:", x.grad.item())  # 8.0
```
Check the derivative by hand: `2x + 2`, evaluated at 3, equals 8.

### Exercise C — Train a simple model
```python
import torch
import torch.nn as nn

# Synthetic relationship: y = 2x + 1
torch.manual_seed(42)
x = torch.linspace(-2, 2, 100).unsqueeze(1)
y = 2 * x + 1

model = nn.Linear(1, 1)
loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.05)

for epoch in range(200):
    predictions = model(x)
    loss = loss_fn(predictions, y)

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print("Learned weight:", model.weight.item())
print("Learned bias:", model.bias.item())
print("Final loss:", loss.item())
```

The model should learn a weight near 2 and a bias near 1. Small differences are normal.

## Day 1 checklist

- [ ] Explain scalar, vector, matrix and tensor.
- [ ] Calculate a dot product by hand.
- [ ] Explain matrix multiplication shapes.
- [ ] Explain probability and softmax.
- [ ] Explain derivative, gradient and chain rule.
- [ ] Explain parameter versus hyperparameter.
- [ ] Explain forward pass, loss, backpropagation and optimizer.
- [ ] Run the tensor and autograd exercises.
- [ ] Train the linear model and inspect the learned parameters.

## Reflection

Before moving on, write a short explanation in your own words:

1. Why does a neural network need gradients?
2. What is the difference between loss and accuracy?
3. What does the optimizer change?
4. Why do we use batches?
5. How do we know whether a model is overfitting?
