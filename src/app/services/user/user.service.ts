import { inject, Injectable } from '@angular/core';
import { User } from '../../models/user.model';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})

export class UserService{
  private userCopy!:User;
  private baseUrl!:string;
  private addUserUrl!: string;
  private getUserUrl!:string;
  private updateUserUrl!:string;
  private deleteUserUrl!:string;
  private PATH_OF_API = `${environment.apiUrl}`;
  private authService = inject(AuthService);
  requestHeader = new HttpHeaders({ 'No-Auth': 'True' });
  headers = new HttpHeaders()
  .set('Content-Type', 'application/json')
  .set('X-API-TOKEN', localStorage.getItem('jwtToken') || '');


  constructor(private httpclient: HttpClient) 
  {    
    this.baseUrl=`${this.PATH_OF_API}/api/user`;
    this.addUserUrl=`${this.PATH_OF_API}/api/user/add`;
    this.getUserUrl=`${this.PATH_OF_API}/api/user/all`;
    this.updateUserUrl=`${this.PATH_OF_API}/api/user/update/`;
    this.deleteUserUrl=`${this.PATH_OF_API}/api/user/delete/`;
  }


  public login(user : User):Observable<any> {
    console.log(user);
    return this.httpclient.post(this.PATH_OF_API + '/authenticate', user, {headers: this.headers});
  }

  public getRole(): string {
  
    var role = localStorage.getItem('role');
    if (role == null || role == undefined) {
      role = '';
    }
    return role;
  }


  public registerUser(user: User):Observable<any>{
    return this.httpclient.post<any>(this.PATH_OF_API+'/registerNewUser',user);
    
  }

  public forUser() {
    return this.httpclient.get(this.PATH_OF_API + '/forUser', {
      responseType: 'text',
    });
  }
  


  public forAdmin() {
    return this.httpclient.get(this.PATH_OF_API + '/forAdmin', {
      responseType: 'text',
    });
  }

  public roleMatch(allowedRoles:any): boolean{
    let isMatch = false;
    const userRoles: any = this.authService.getRoles();

    if (userRoles != null && userRoles) {
      
      for (let i = 0; i < userRoles.length; i++) {
        for (let j = 0; j < allowedRoles.length; j++) {
          if (userRoles[i].roleName === allowedRoles[j]) {
            isMatch = true;
            return isMatch;
          } else {
            return isMatch;
          }
        }
      }
      return isMatch;
    }else {return isMatch;}
  }

  public setData(user :User)
  {
    this.userCopy=user;

  }
  public getData():User
  {
    return this.userCopy;
  }
  public getUser(): Observable<User[]>{
    return this.httpclient.get<User[]>(`${this.getUserUrl}`);
  }

  public getUsers(): Observable<User[]> {
    return this.httpclient.get<User[]>(`${this.baseUrl}/all`);
  }

  public postUser(user: User): Observable<User> {
    return this.httpclient.post<User>(`${this.addUserUrl}`, user);
  }

  public updateUser(id: number, user: User  | FormData): Observable<User>{
    return this.httpclient.put<User>(`${this.updateUserUrl}/${id}`,user);
  }
  public getUserById(id:number, user: User): Observable<User>{
    return this.httpclient.get<User>(`${this.baseUrl}/${id}`);
  }
  
  public deleteUser(id:number): Observable<User>{
    return this.httpclient.delete<User>(`${this.deleteUserUrl}${id}`);
  }

  deactivateAccount(): Observable<void> {
  const token = localStorage.getItem('token');

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  return this.httpclient.put<void>(
    `${this.baseUrl}/deactivate`,
    {},
    { headers }
  );
}
    
}