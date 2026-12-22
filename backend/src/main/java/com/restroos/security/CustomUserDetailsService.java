package com.restroos.security;

import com.restroos.entity.StaffProfile;
import com.restroos.entity.User;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.repository.StaffProfileRepository;
import com.restroos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        StaffType staffType = null;
        if (user.getRole() == Role.STAFF) {
            staffType = staffProfileRepository.findByUserId(user.getId())
                    .map(StaffProfile::getStaffType)
                    .orElse(null);
        }

        return new CustomUserDetails(user, staffType);
    }
}
