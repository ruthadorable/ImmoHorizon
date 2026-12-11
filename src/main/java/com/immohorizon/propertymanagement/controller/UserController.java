package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.dto.UpdateUserRequest;
import com.immohorizon.propertymanagement.dto.UserDto;
import com.immohorizon.propertymanagement.mapper.UserMapperImpl;
import com.immohorizon.propertymanagement.model.LoginRequest;
import com.immohorizon.propertymanagement.model.LoginResponse;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.request.RegisterRequest;
import com.immohorizon.propertymanagement.services.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.List;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins="${FRONTEND_URL}")
public class UserController {
    public UserController(){

    }
    @Autowired
    UserService userService;
    private static final Logger logger =
            LoggerFactory.getLogger(UserService.class);

    @PostMapping(path="/addUser")
    public User createUser(@RequestBody User user)
    {
        logger.info("Creating user");
        return  userService.createUser(user);
    }
    @GetMapping(path="/all")
    public List<User> getUsers()
    {
        logger.info("Get all users");
        return userService.getUsers();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable Integer id) {

        if (id == null) {
            return ResponseEntity.badRequest().build();
        }
        logger.info("Get user by id: {}", id);
        UserDto dto= userService.getUserById(id);
        UserMapperImpl mapper = new UserMapperImpl();
        User user= mapper.toEntity(dto);


        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(user);
    }
    @DeleteMapping(path="delete/{id}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable int id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserDto> updateUser(
            @PathVariable Integer id,
            @RequestBody @Valid UpdateUserRequest request,
            Authentication authentication) {

        UserDto updatedUser = userService.updateUser(
                id, request
        );

        return ResponseEntity.ok(updatedUser);
    }

}