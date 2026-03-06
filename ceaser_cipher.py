import sys

def cipher_string(string_to_cipher_fun: str, alphabet_fun: str, number_to_move_fun: int):
    string_encrypted = ""
    
    for i in string_to_cipher_fun:
        position = alphabet_fun.find(i.lower())
        
        if position == -1:
            string_encrypted += i  
        else:
            new_position = (position + number_to_move_fun) % len(alphabet_fun)
            
            string_encrypted += alphabet_fun[new_position].upper() if i.isupper() else alphabet_fun[new_position]
            
    return string_encrypted
    
def descipher_string(string_to_descipher_fun, alphabet_fun: str, number_to_move_fun: int):
    string_decrypted = ""
    
    for i in string_to_descipher_fun:
        position = alphabet_fun.find(i.lower())
    
        if position == -1:
            string_decrypted += i 
        else:
            new_position = (position - number_to_move_fun) % len(alphabet_fun)
            
            string_decrypted += alphabet_fun[new_position].upper() if i.isupper() else alphabet_fun[new_position]
            
    return string_decrypted

alphabet = "abcdefghijklmnñopqrstuvwxyz"

while True:
    try:
        cipher = int(input("Do you want to cipher or descipher? (1 for cipher, 2 for descipher): "))
        if cipher in [1, 2]:
            break
        else:
            print("Please type 1 or 2.")
    except ValueError:
        print("That's not a number! Please type a valid integer")

while True:
    try:
        number_to_move = int(input("How many characters do you want to move?: "))
        if number_to_move < 0:
            print("Error: The number must be a positive integer")
            continue
        break 
    except ValueError:
        print("Error: You must enter a numeric value (3, 5, 10)")

string_to_cipher = input("Type the text you want to cipher/descipher: ")

match cipher:
    case 1:
        print(cipher_string(string_to_cipher, alphabet, number_to_move))
    case 2:
        print(descipher_string(string_to_cipher, alphabet, number_to_move))
    case _:
        sys.exit("Not valid option.")