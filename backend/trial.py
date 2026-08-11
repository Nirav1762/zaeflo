from datetime import datetime
now = datetime.now()    
currentQuarter = now.month // 3 + 1 
CurrentMonthMinusOne = (now.month - 1) % 12
currentMonthMinuesTwo = (now.month - 2) % 12

print(currentMonthMinuesTwo)





