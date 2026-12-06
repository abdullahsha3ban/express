1. WhatistheNode.jsEventLoop? (0.5Grade)

The Event Loop is the mechanism in Node.js that handles asynchronous operations despite JavaScript being single-threaded. It continuously monitors the Call Stack, and when it is empty, it moves ready callbacks from the queues onto the stack to be executed. This makes Node.js fast and able to handle many concurrent requests without blocking (non-blocking I/O).

2. WhatisLibuvandWhatRoleDoesItPlayinNode.js? (0.5Grade)

Libuv is a cross-platform C library used by Node.js that implements the Event Loop and handles asynchronous I/O operations such as file system access, networking, and timers. It uses a thread pool to run heavy operations in the background, which keeps the main thread non-blocking and allows Node.js to handle many concurrent operations efficiently.

3. HowDoesNode.jsHandleAsynchronousOperationsUndertheHood? (0.5Grade)

Node.js is single-threaded, but it handles asynchronous operations by delegating them to libuv. Network operations and timers are handled by the operating system, while heavy operations such as file system access and cryptography run on libuv's thread pool. When an operation finishes, its callback is added to a queue, and the Event Loop executes it once the Call Stack is empty. This keeps the main thread non-blocking, so Node.js can handle many concurrent operations efficiently.

4. WhatistheDifferenceBetweentheCallStack,EventQueue,andEventLoopinNode.js? (0.5Grade)

The Call Stack is where synchronous code is executed, one function at a time (LIFO). The Event Queue holds the callbacks of completed asynchronous operations while they wait to be executed (FIFO). The Event Loop is the mechanism that continuously checks whether the Call Stack is empty, and if so, moves the next callback from the queue to the stack for execution. Together, they allow Node.js to handle asynchronous operations without blocking the main thread.


5. WhatistheNode.jsThreadPoolandHowtoSettheThreadPoolSize? (0.5Grade)

The Node.js Thread Pool is a set of background worker threads managed by libuv, used to execute heavy operations such as file system access, cryptography, and compression without blocking the main thread. It has 4 threads by default, and its size (up to 1024) can be changed using the UV_THREADPOOL_SIZE environment variable, for example UV_THREADPOOL_SIZE=8 node index.js.


6. HowDoesNode.jsHandleBlockingandNon-BlockingCodeExecution? (0.5Grade)

Blocking code runs on the main thread and prevents any other code from executing until it completes  fs.readFileSync. Non-blocking code delegates the operation to libuv (the OS or the thread pool) and lets the main thread continue; when the operation finishes, its callback is placed in the queue and executed by the Event Loop  fs.readFile. Node.js relies on non-blocking I/O to handle many concurrent requests efficiently without freezing the main thread.