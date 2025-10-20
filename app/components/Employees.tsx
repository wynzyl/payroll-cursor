import { Employee } from '@prisma/client';

export default function Employees({id, firstName, lastName, email, position}: Employee) {
    const employees = {id, firstName, lastName, email, position};
  return (
    <div >
       <div >
                <h3 >{employees.firstName} {employees.lastName}</h3>
                <p >{employees.email} {employees  .position}</p>  
    </div>
    </div>
  );
}