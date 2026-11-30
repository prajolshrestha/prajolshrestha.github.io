---
layout: learning_course
title: Deep learning from scratch
slug: deep-learning
description: Tensors, layers and the architectures built from them — from ResNets and U-Nets to a framework written in NumPy, transformers, diffusion and a vision-language model.
repo_path: Tensors
---

A deep network is a stack of a few simple operations on tensors: multiply by a
matrix, slide a small kernel, look up a row, normalise, add. This course takes
those operations one at a time, shows exactly what each does to the shape and the
numbers of a tensor, and then assembles them into the two architectures that
appear everywhere in vision: the **ResNet** and the **U-Net**.

The course draws on two repositories. Lessons 1–8 come from the `Tensors` folder
of the main practice repository linked below. Lessons 9–17 come from
[Deep-Learning-Problems](https://github.com/prajolshrestha/Deep-Learning-Problems):
they rebuild a small deep learning framework in plain NumPy — fully connected,
convolutional and recurrent layers with hand-written backpropagation — then return
to PyTorch for a classification project, attention and the transformer, Stable
Diffusion and the PaliGemma vision-language model.

Most lessons have a live animation, and the code is checked the hard way — by
counting parameters, pushing a tensor through every layer, and comparing
hand-written gradients with numerical ones. Several models crash or train
incorrectly in ways their scripts never reveal; finding and fixing those bugs is
the most instructive part of the course.

### Prerequisites

- The [linear algebra course](/learning/linear-algebra/): matrix–vector
  products, composition, and why a product of matrices is still one matrix.
- Basic Python. Lesson 8 needs a C++17 compiler and CMake; lessons 9–12 need only
  NumPy (and SciPy for the convolution layer).

### Running the code

```bash
cd Tensors
pip install torch torchvision matplotlib
jupyter notebook 00_tensor_fundamentals_pytorch.ipynb
python deep_learning_practice/deep_learning_in_python_cuda/resnet18/resnet_18.py
```

For the second repository:

```bash
git clone https://github.com/prajolshrestha/Deep-Learning-Problems.git
cd Deep-Learning-Problems/01_ANN/src
pip install numpy scipy scikit-learn tabulate matplotlib
python NeuralNetworkTests.py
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
