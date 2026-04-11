package com.example.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


import com.example.entity.Role;
import com.example.entity.User;
import com.example.entity.UserRole;
import com.example.repository.RoleRepository;
import com.example.repository.UserRepository;
import com.example.repository.UserRoleRepository;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRoleRepository userRoleRepository;

    public User login(String username, String password) {
        User user = userRepository
                .findByUsernameAndStatus(username, 1)
                .orElseThrow(() -> new RuntimeException("User không tồn tại"));

        if (!user.getPassword().equals(password)) {
            throw new RuntimeException("Sai mật khẩu");
        }

        return user;
    }

    public User register(String username, String password, String full_name, String email, String phone) {
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại!");
        }
        if (email != null && userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email đã được sử dụng!");
        }

        User newUser = new User();
        newUser.setUsername(username);
        newUser.setPassword(password);
        newUser.setFull_name(full_name);
        newUser.setEmail(email);
        newUser.setPhone(phone);
        newUser.setStatus(1);

        User savedUser = userRepository.save(newUser);

        Role userRole = roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new RuntimeException(
                        "Lỗi cấu hình: Chưa có quyền 'USER' trong cơ sở dữ liệu!"));
        UserRole newUserRole = new UserRole();
        newUserRole.setUser(savedUser);
        newUserRole.setRole(userRole);
        userRoleRepository.save(newUserRole);

        // Gán Role vào Entity để báo cho code bên ngoài biết, tránh NullPointerException
        savedUser.setUserRoles(java.util.Collections.singletonList(newUserRole));
        
        return savedUser;
    }
}
