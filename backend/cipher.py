ALPHABET = "abcdefghijklmnñopqrstuvwxyz"
PASSWORD_SHIFT = 7  # Fixed shift used for password encryption

def cipher_string(string_to_cipher: str, alphabet: str, number_to_move: int) -> str:
    string_encrypted = ""

    for char in string_to_cipher:
        position = alphabet.find(char.lower())

        if position == -1:
            string_encrypted += char
        else:
            new_position = (position + number_to_move) % len(alphabet)
            string_encrypted += (
                alphabet[new_position].upper()
                if char.isupper()
                else alphabet[new_position]
            )

    return string_encrypted

def decipher_string(string_to_decipher: str, alphabet: str, number_to_move: int) -> str:
    string_decrypted = ""

    for char in string_to_decipher:
        position = alphabet.find(char.lower())

        if position == -1:
            string_decrypted += char
        else:
            new_position = (position - number_to_move) % len(alphabet)
            string_decrypted += (
                alphabet[new_position].upper()
                if char.isupper()
                else alphabet[new_position]
            )

    return string_decrypted

def hash_password(password: str) -> str:
    return cipher_string(password, ALPHABET, PASSWORD_SHIFT)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return hash_password(plain_password) == hashed_password
