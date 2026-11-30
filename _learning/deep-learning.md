---
layout: learning_course
title: Deep learning from scratch
slug: deep-learning
description: Tensors, layers and the architectures built from them — linear layers, convolutions, embeddings, normalisation, ResNets and U-Nets — in PyTorch and LibTorch.
repo_path: Tensors
---

A deep network is a stack of a few simple operations on tensors: multiply by a
matrix, slide a small kernel, look up a row, normalise, add. This course takes
those operations one at a time, shows exactly what each does to the shape and the
numbers of a tensor, and then assembles them into the two architectures that
appear everywhere in vision: the **ResNet** and the **U-Net**.

Every lesson has a live animation, and the architecture lessons check the
scripts in the repository the hard way — by counting parameters and pushing a
tensor through every layer. Two of the models crash on their first forward pass,
which the scripts never show because they only `print(model)`. Finding and fixing
those bugs is the most instructive part of the course.

### Prerequisites

- The [linear algebra course](/learning/linear-algebra/): matrix–vector
  products, composition, and why a product of matrices is still one matrix.
- Basic Python. Lesson 8 needs a C++17 compiler and CMake.

### Running the code

```bash
cd Tensors
pip install torch torchvision matplotlib
jupyter notebook 00_tensor_fundamentals_pytorch.ipynb
python deep_learning_practice/deep_learning_in_python_cuda/resnet18/resnet_18.py
```

Everything runs on a CPU; a CUDA GPU is used when one is available. The C++
examples under `deep_learning_in_cpp_cuda/` need
[LibTorch](https://pytorch.org/get-started/locally/), the C++ distribution of
PyTorch.

### A habit worth keeping

Printing a model shows its layers; it does not run them. Before training
anything, push one dummy batch through and check the output shape:

```python
x = torch.randn(1, 3, 224, 224)
print(model(x).shape)
```

That single line would have caught both of the architecture bugs this course
finds.
