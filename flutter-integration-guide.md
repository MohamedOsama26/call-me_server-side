# Flutter Integration Guide

## Socket.IO Client Setup for Flutter

### 1. Add Dependencies
```yaml
dependencies:
  socket_io_client: ^2.0.3+1
  permission_handler: ^10.4.3
```

### 2. Flutter Socket Service Example
```dart
import 'package:socket_io_client/socket_io_client.dart' as IO;

class ChatSocketService {
  static IO.Socket? _socket;
  static String? _userId;
  static String? _userName;
  
  static void connect({
    required String serverUrl,
    required String userId,
    required String userName,
    String? token,
    String? userAvatar,
  }) {
    _userId = userId;
    _userName = userName;
    
    _socket = IO.io(serverUrl, 
      IO.OptionBuilder()
        .setTransports(['websocket', 'polling'])
        .enableAutoConnect()
        .enableForceNew()
        .setAuth({
          'token': token ?? 'flutter-client-token',
          'userId': userId,
          'userName': userName,
          'userAvatar': userAvatar,
          'deviceInfo': {
            'platform': 'flutter',
            'version': '1.0.0',
          }
        })
        .build()
    );
    
    _setupEventListeners();
  }
  
  static void _setupEventListeners() {
    // Connection events
    _socket?.on('connect', (data) {
      print('✅ Connected to server');
      _handleAppStateChanges();
    });
    
    _socket?.on('connected', (data) {
      print('📋 Server response: $data');
    });
    
    _socket?.on('disconnect', (data) {
      print('🔌 Disconnected: $data');
    });
    
    // Message events
    _socket?.on('newMessage', (data) {
      // Handle incoming message
      print('💬 New message: $data');
    });
    
    _socket?.on('messageSent', (data) {
      // Handle message sent confirmation
      print('✅ Message sent: $data');
    });
    
    // Typing events
    _socket?.on('userTyping', (data) {
      // Handle typing indicator
      print('⌨️ User typing: $data');
    });
    
    // Error handling
    _socket?.on('error', (data) {
      print('❌ Socket error: $data');
    });
  }
  
  static void sendMessage({
    required String content,
    String? roomId,
    String? recipientId,
    String type = 'text',
  }) {
    if (_socket?.connected == true) {
      _socket?.emit('sendMessage', {
        'content': content,
        'tempId': DateTime.now().millisecondsSinceEpoch.toString(),
        'type': type,
        if (roomId != null) 'roomId': roomId,
        if (recipientId != null) 'recipientId': recipientId,
      });
    }
  }
  
  static void joinRoom(String roomId) {
    _socket?.emit('joinRoom', roomId);
  }
  
  static void startTyping({String? roomId, String? recipientId}) {
    _socket?.emit('typing', {
      'isTyping': true,
      'roomId': roomId,
      'recipientId': recipientId,
    });
  }
  
  static void stopTyping({String? roomId, String? recipientId}) {
    _socket?.emit('typing', {
      'isTyping': false,
      'roomId': roomId,
      'recipientId': recipientId,
    });
  }
  
  static void _handleAppStateChanges() {
    // Listen to Flutter app lifecycle
    WidgetsBinding.instance.addObserver(
      AppLifecycleObserver(
        onAppStateChanged: (AppLifecycleState state) {
          String appState;
          switch (state) {
            case AppLifecycleState.paused:
              appState = 'background';
              break;
            case AppLifecycleState.resumed:
              appState = 'foreground';
              break;
            default:
              appState = 'active';
          }
          
          _socket?.emit('appStateChange', {'state': appState});
        },
      ),
    );
  }
  
  static void disconnect() {
    _socket?.disconnect();
    _socket = null;
  }
}
```

### 3. Connection Examples

**Development:**
```dart
ChatSocketService.connect(
  serverUrl: 'http://10.0.2.2:3000', // Android emulator
  // serverUrl: 'http://localhost:3000', // iOS simulator
  userId: 'flutter-user-123',
  userName: 'Flutter User',
  token: 'your-jwt-token',
);
```

**Production:**
```dart
ChatSocketService.connect(
  serverUrl: 'wss://your-domain.com',
  userId: 'flutter-user-123',
  userName: 'Flutter User',
  token: 'your-jwt-token',
);
```

### 4. Important Notes for Flutter

- **Android Emulator**: Use `10.0.2.2` instead of `localhost`
- **iOS Simulator**: Can use `localhost`
- **Network Permissions**: Add internet permission in `android/app/src/main/AndroidManifest.xml`
- **Background Handling**: App state changes are handled automatically
- **Reconnection**: Socket.IO handles reconnection automatically

### 5. Testing with Flutter

Use the provided `test-client.html` to test server functionality before implementing in Flutter.

### 6. Error Handling

```dart
_socket?.on('connect_error', (data) {
  print('❌ Connection error: $data');
  // Implement retry logic
});

_socket?.on('messageError', (data) {
  print('❌ Message error: $data');
  // Show error to user
});
```

