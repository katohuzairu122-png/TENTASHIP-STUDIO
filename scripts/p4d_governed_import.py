"""Shared loader for hyphenated predecessor and additive fixture scripts."""
import importlib.util
from pathlib import Path
def load(name,file):
    s=importlib.util.spec_from_file_location(name,Path(__file__).resolve().parent/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
library=load('p4d_governed_library','p4d-governed-library.py')
